// File: api/products.js - Đọc/lưu danh sách sản phẩm (src/data/products.json) và ảnh lên GitHub (chỉ admin)
import { verifyToken } from './_auth.js';

const FILE_PATH = 'src/data/products.json';
const ALLOWED_IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const getGithubConfig = () => ({
  token: process.env.GITHUB_TOKEN || '',
  repo: process.env.GITHUB_REPO || 'hoangtiny/tiemquatang1998',
  branch: process.env.GITHUB_BRANCH || 'main',
});

const ghHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'Content-Type': 'application/json',
  'User-Agent': 'tiemquatang1998-admin',
});

const sanitizeFilename = (name) => {
  const raw = String(name || 'image.png').toLowerCase();
  const dot = raw.lastIndexOf('.');
  const ext = dot >= 0 ? raw.slice(dot) : '.png';
  const safeExt = ALLOWED_IMAGE_EXT.has(ext) ? ext : '.png';
  const base = (dot >= 0 ? raw.slice(0, dot) : raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'sp';
  return `${Date.now()}-${base}${safeExt}`;
};

export default async function handler(req, res) {
  if (!verifyToken(req)) {
    return res.status(401).json({ success: false, message: 'Chưa đăng nhập hoặc phiên đã hết hạn' });
  }

  const { token, repo, branch } = getGithubConfig();
  if (!token) {
    return res.status(500).json({
      success: false,
      message: 'Máy chủ chưa cấu hình GITHUB_TOKEN. Hãy thêm biến GITHUB_TOKEN trên Vercel rồi Redeploy.'
    });
  }

  const baseUrl = `https://api.github.com/repos/${repo}/contents`;

  // 1. GET: Đọc danh sách sản phẩm mới nhất từ GitHub
  if (req.method === 'GET') {
    try {
      const response = await fetch(`${baseUrl}/${FILE_PATH}?ref=${encodeURIComponent(branch)}`, {
        headers: ghHeaders(token),
      });
      if (!response.ok) {
        const errText = await response.text();
        console.error('GitHub GET products error:', response.status, errText);
        return res.status(502).json({ success: false, message: 'Không đọc được danh sách sản phẩm từ GitHub' });
      }
      const data = await response.json();
      const decoded = Buffer.from(data.content || '', 'base64').toString('utf8');
      const products = JSON.parse(decoded);
      return res.status(200).json({ success: true, products, sha: data.sha });
    } catch (error) {
      console.error('GET /api/products error:', error);
      return res.status(500).json({ success: false, message: 'Lỗi máy chủ khi tải sản phẩm' });
    }
  }

  // 2. PUT: Lưu toàn bộ danh sách sản phẩm lên GitHub -> Vercel tự động deploy
  if (req.method === 'PUT') {
    try {
      const { products, sha, message } = req.body || {};
      if (!Array.isArray(products)) {
        return res.status(400).json({ success: false, message: 'Dữ liệu sản phẩm không hợp lệ' });
      }
      for (const p of products) {
        if (!p || typeof p !== 'object' || !String(p.name || '').trim() || !String(p.price || '').trim()) {
          return res.status(400).json({ success: false, message: 'Mỗi sản phẩm phải có tên và giá' });
        }
      }

      let currentSha = sha;
      if (!currentSha) {
        const metaRes = await fetch(`${baseUrl}/${FILE_PATH}?ref=${encodeURIComponent(branch)}`, {
          headers: ghHeaders(token),
        });
        if (metaRes.ok) {
          const meta = await metaRes.json();
          currentSha = meta.sha;
        }
      }

      const content = Buffer.from(JSON.stringify(products, null, 2) + '\n', 'utf8').toString('base64');
      const commitMsg = String(message || 'Cập nhật danh sách sản phẩm từ trang quản trị').slice(0, 120);

      const putRes = await fetch(`${baseUrl}/${FILE_PATH}`, {
        method: 'PUT',
        headers: ghHeaders(token),
        body: JSON.stringify({
          message: commitMsg,
          content,
          sha: currentSha,
          branch,
        }),
      });

      const putData = await putRes.json();
      if (!putRes.ok) {
        console.error('GitHub PUT products error:', putRes.status, putData);
        if (putRes.status === 409) {
          return res.status(409).json({
            success: false,
            message: 'Dữ liệu trên GitHub vừa có thay đổi mới. Hãy tải lại trang trước khi lưu.'
          });
        }
        return res.status(502).json({
          success: false,
          message: putData.message || 'Không lưu được lên GitHub'
        });
      }

      return res.status(200).json({
        success: true,
        sha: putData.content?.sha,
        commitUrl: putData.commit?.html_url,
      });
    } catch (error) {
      console.error('PUT /api/products error:', error);
      return res.status(500).json({ success: false, message: 'Lỗi máy chủ khi lưu sản phẩm' });
    }
  }

  // 3. POST: Tải ảnh sản phẩm lên public/anhdep/uploads/ trên GitHub
  if (req.method === 'POST') {
    try {
      const { filename, dataUrl } = req.body || {};
      if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
        return res.status(400).json({ success: false, message: 'File ảnh không hợp lệ' });
      }
      const base64 = dataUrl.split(',')[1] || '';
      if (!base64 || base64.length > 3_500_000) {
        return res.status(413).json({ success: false, message: 'Ảnh quá lớn (tối đa khoảng 2.5MB)' });
      }

      const safeName = sanitizeFilename(filename);
      const repoPath = `public/anhdep/uploads/${safeName}`;
      const putRes = await fetch(`${baseUrl}/${repoPath}`, {
        method: 'PUT',
        headers: ghHeaders(token),
        body: JSON.stringify({
          message: `Thêm ảnh sản phẩm ${safeName}`,
          content: base64,
          branch,
        }),
      });

      const putData = await putRes.json();
      if (!putRes.ok) {
        console.error('GitHub upload image error:', putRes.status, putData);
        return res.status(502).json({ success: false, message: 'Không tải được ảnh lên GitHub' });
      }

      return res.status(200).json({
        success: true,
        path: `/anhdep/uploads/${safeName}`,
        previewUrl: putData.content?.download_url || `/anhdep/uploads/${safeName}`,
      });
    } catch (error) {
      console.error('POST /api/products image error:', error);
      return res.status(500).json({ success: false, message: 'Lỗi máy chủ khi tải ảnh' });
    }
  }

  return res.status(405).json({ success: false, message: 'Method Not Allowed' });
}
