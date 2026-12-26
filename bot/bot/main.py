import logging
from bot.config import TELEGRAM_TOKEN
from bot.handlers.start import conv_handler
from telegram.ext import ApplicationBuilder

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def main():
    try:
        application = ApplicationBuilder().token(TELEGRAM_TOKEN).build()

        application.add_handler(conv_handler)

        application.run_polling(allowed_updates=["message"])
    except Exception as e:
        logger.error("Bot failed to start: %s", e)


if __name__ == '__main__':
    main()
