export const logout = async (req, res) => {
    res.clearCookie('authorization', {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
    });
    res.status(200).json({
        status: 'success',
        message: 'Logged out successfully',
    });
};
