import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf } from '../services/interview.api.js';
import { useContext, useEffect } from 'react';
import { InterviewContext } from '../interview.context.jsx';
import { useParams } from 'react-router';

export const useInterview = () => {
  const context = useContext(InterviewContext);
  const { interviewId } = useParams();
  if (!context) throw new Error('useInterview must be used within an InterviewProvider');

  const { loading, setLoading, report, setReport, reports, setReports } = context;

  const generateReport = async (payload) => {
    setLoading(true);
    try {
      const response = await generateInterviewReport(payload);
      setReport(response.interviewReport);
      return response.interviewReport;
    } finally {
      setLoading(false);
    }
  };

  const getReportById = async (id) => {
    setLoading(true);
    try {
      const response = await getInterviewReportById(id);
      setReport(response.interviewReport);
      return response.interviewReport;
    } catch (error) {
      console.error('Could not load interview report:', error);
      setReport(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getReports = async () => {
    setLoading(true);
    try {
      const response = await getAllInterviewReports();
      setReports(response.interviewReports || []);
      return response.interviewReports || [];
    } catch (error) {
      console.error('Could not load interview history:', error);
      setReports([]);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const getResumePdf = async (interviewReportId) => {
    setLoading(true);
    try {
      const response = await generateResumePdf({ interviewReportId });
      const url = window.URL.createObjectURL(new Blob([response], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `PrepWise_Resume_${interviewReportId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Could not download PDF:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (interviewId) getReportById(interviewId);
    else getReports();
    // Fetch when route ID changes; the callbacks use the stable context actions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interviewId]);

  return { loading, report, reports, generateReport, getReportById, getReports, getResumePdf };
};
