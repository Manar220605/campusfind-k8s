import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import About from './pages/About';
import Dashboard from './pages/Dashboard';
import ItemDetails from './pages/ItemDetails';
import Items from './pages/Items';
import NotFound from './pages/NotFound';
import ReportItem from './pages/ReportItem';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="items" element={<Items />} />
        <Route path="items/:id" element={<ItemDetails />} />
        <Route path="report" element={<ReportItem />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
