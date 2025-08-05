import Header from '../components/Header';
import ProductList from '../components/ProductList';
import { Package } from 'lucide-react';

const Home = () => {
  return (
    <div className='bg-gradient-to-br from-[#0a0f2c] via-[#0e1b40] to-[#081028] min-h-screen '>
      <Header
        icon={<Package className="w-8 h-8 text-white mt-2" />}
        title="Product Management Dashboard"
        subtitle="Easily manage, search, and organize all your products in one place."
      />
      <ProductList />
    </div>
  );
};

export default Home;
