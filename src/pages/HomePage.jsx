import React, { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import Seo from '../components/Seo';
import Categories from '../components/Categories';
import FeaturedProducts from '../components/FeaturedProducts';
import FeaturedImages from '../components/FeaturedImages';
import CustomerGallery from '../components/CustomerGallery';
import { getProducts } from '../services/productService';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const wpProducts = await getProducts();
        setProducts(wpProducts);
      } catch (error) {
        console.error("Home: Failed to load products", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <>
      <Seo title="Set quà, hộp quà in ảnh theo yêu cầu" description="Tiệm 1998: set quà tặng, hộp quà tự làm, móc khóa và ảnh in theo yêu cầu cho sinh nhật, kỷ niệm, tốt nghiệp. Đặt nhanh qua Zalo hoặc Instagram." path="/" image="/anhdep/banner.jpg" />
      <Hero />
      <Categories />
      {loading ? (
          <div className="py-12 text-center text-gray-500">Đang tải sản phẩm...</div>
      ) : (
          <FeaturedProducts products={products} />
      )}
      <FeaturedImages />
      <CustomerGallery />
    </>
  );
};

export default HomePage;
