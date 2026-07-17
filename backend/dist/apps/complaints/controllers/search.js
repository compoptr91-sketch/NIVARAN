import { complaintsService } from '../services/complaints.service.js';
export const searchComplaints = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const q = req.query.q || '';
        const useAi = req.query.ai === 'true';
        if (!q.trim()) {
            return res.status(400).json({ status: 'fail', message: 'Search query is required' });
        }
        const results = await complaintsService.searchComplaints(userId, q.trim(), useAi);
        res.status(200).json({
            status: 'success',
            message: `Search completed (${useAi ? 'AI Semantic' : 'Keyword'} mode)`,
            data: { complaints: results, query: q, aiSearch: useAi },
        });
    }
    catch (error) {
        const isLimitError = error.message?.startsWith('LIMIT_EXCEEDED:');
        res.status(isLimitError ? 403 : 400).json({
            status: 'fail',
            message: error.message || 'Search failed',
        });
    }
};
