import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { EnquiryProvider } from './context/EnquiryContext';
import { Layout } from './components/layout/Layout';
import { Home } from './pages/Home';
import { Collection } from './pages/Collection';
import { ProductDetail } from './pages/ProductDetail';
import { Customizer } from './pages/Customizer';
import { Enquiry } from './pages/Enquiry';
import { TryOn } from './pages/TryOn';
import { DesignSystemPreview } from './pages/DesignSystemPreview';

export function App() {
  return (
    <EnquiryProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/collection" element={<Collection />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/customizer" element={<Customizer />} />
            <Route path="/enquiry" element={<Enquiry />} />
            <Route path="/try-on" element={<TryOn />} />
            <Route path="/design-system" element={<DesignSystemPreview />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </EnquiryProvider>
  );
}

export default App;
