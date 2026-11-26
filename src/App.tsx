import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { Attrs, Gems } from './pages/Build';
import Faq from './pages/Faq';
import Guide from './pages/Guide';
import Home from './pages/Home';
import { Items, Recipes } from './pages/Items';
import { Beasts, Enemies, Titles, TranMa } from './pages/Misc';
import NgoDao from './pages/NgoDao';
import NotFound from './pages/NotFound';
import Realms from './pages/Realms';
import { SkillDetail, Skills } from './pages/Skills';
import Tools from './pages/Tools';
import { Field, MapDetail, Maps } from './pages/World';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/bat-dau" element={<Guide />} />
        <Route path="/hoi-dap" element={<Faq />} />
        <Route path="/cong-cu" element={<Tools />} />
        <Route path="/canh-gioi" element={<Realms />} />
        <Route path="/thuoc-tinh" element={<Attrs />} />
        <Route path="/luyen-dan" element={<Recipes />} />
        <Route path="/ngoc" element={<Gems />} />
        <Route path="/cong-phap" element={<Skills />} />
        <Route path="/cong-phap/:id" element={<SkillDetail />} />
        <Route path="/ngo-dao" element={<NgoDao />} />
        <Route path="/linh-thu" element={<Beasts />} />
        <Route path="/bi-canh" element={<Maps />} />
        <Route path="/bi-canh/:id" element={<MapDetail />} />
        <Route path="/linh-vuc" element={<Field />} />
        <Route path="/tran-ma" element={<TranMa />} />
        <Route path="/yeu-thu" element={<Enemies />} />
        <Route path="/vat-pham" element={<Items />} />
        <Route path="/danh-hieu" element={<Titles />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
