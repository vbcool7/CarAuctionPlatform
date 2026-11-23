
const verifyTurnstile = async (req, res, next) => {
    try {
        const token = req.body.captchaToken;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Captcha verification is required',
            });
        }

        const response = await fetch(
            'https://challenges.cloudflare.com/turnstile/v0/siteverify',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({
                    secret: process.env.TURNSTILE_SECRET_KEY,
                    response: token,
                }),
            }
        );

        const result = await response.json();

        if (!result.success) {
            return res.status(403).json({
                success: false,
                message: 'Captcha verification failed. Please try again.',
            });
        }

        // Optional: accept only your configured hostnames.
        const allowedHosts = (process.env.TURNSTILE_ALLOWED_HOSTS || 'localhost')
            .split(',').map((h) => h.trim()).filter(Boolean);

        if (!allowedHosts.includes(result.hostname)) {
            return res.status(403).json({
                success: false,
                message: 'Invalid verification hostname',
            });
        }

        next();
    } catch (error) {
        console.error('Turnstile verification error:', error);

        return res.status(500).json({
            success: false,
            message: 'Verification service unavailable',
        });
    }
};

export default verifyTurnstile;
