/* AI Architect Prep — routes */
import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DesignsProvider } from './context/DesignsContext';
import Hub from './pages/Hub';
import Notes from './pages/Notes';
import BookNotes from './pages/BookNotes';
import DesignTemplate from './pages/DesignTemplate';
import StudyPlan from './pages/StudyPlan';
import Progress from './pages/Progress';
import FraudDetection from './pages/FraudDetection';
import DesignNoteView from './pages/DesignNoteView';
import SystemDesignTopicList from './components/SystemDesignTopicList';
import SystemDesignTopic from './pages/SystemDesignTopic';
import NotFound from './pages/NotFound';

export default function App() {
  const location = useLocation();

  // Keep query params (e.g. ?id=...) on the /notes route across navigations
  useEffect(() => {}, [location]);

  return (
    <DesignsProvider>
      <Routes>
        <Route path="/" element={<Layout><Hub /></Layout>} />
        <Route path="/study-plan" element={<Layout><StudyPlan /></Layout>} />
        <Route path="/progress" element={<Layout><Progress /></Layout>} />
        <Route path="/book-notes" element={<Layout><BookNotes /></Layout>} />
        <Route path="/design-template" element={<Layout><DesignTemplate /></Layout>} />
        <Route path="/notes/:id" element={<Layout><Notes /></Layout>} />
        <Route path="/notes" element={<Layout><Notes /></Layout>} />
        <Route path="/fraud-detection" element={<Layout><FraudDetection /></Layout>} />
        <Route path="/system-design" element={<Layout><SystemDesignTopicList /></Layout>} />
        <Route path="/system-design/:slug" element={<Layout><SystemDesignTopic /></Layout>} />
        <Route path="/designs/:id" element={<Layout><DesignNoteView /></Layout>} />
        <Route path="*" element={<Layout><NotFound /></Layout>} />
      </Routes>
    </DesignsProvider>
  );
}
