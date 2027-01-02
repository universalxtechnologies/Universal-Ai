import sys
import logging
import asyncio
from aiogram import Bot, Dispatcher, F, types
from aiogram.filters import CommandStart, Command
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode
from handler import WebMasterEngine

# Configuration token for universalxAI_bot
API_TOKEN = "YOUR_BOT_TOKEN_HERE"

logging.basicConfig(level=logging.INFO, stream=sys.stdout)
bot = Bot(token=API_TOKEN, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
dp = Dispatcher()

@dp.message(CommandStart())
async def cmd_start(message: types.Message):
    await message.answer(
        "🌐 <b>Universal Web Master AI Initialized</b>\n\n"
        "I am your fully autonomous web master assistant. Send me any query, movie name, app request, or email topic!\n\n"
        "<b>Commands:</b>\n"
        "• <code>/search &lt;query&gt; - Live step-by-step web search\n"
        "• /movie &lt;title&gt; - Find download and stream links\n"
        "• /app &lt;name&gt; - Locate apps & web versions\n"
        "• /email &lt;topic&gt; - Draft professional emails"
    )

@dp.message(Command("search"))
async def cmd_search(message: types.Message):
    parts = message.text.split(maxsplit=1)
    if len(parts) < 2:
        await message.answer("⚠️ Please provide a search query. Example: /search Kali Linux root tools")
        return

    query = parts[1]
    status_msg = await message.answer("🌐 Initializing Web Master search sequence...")

    data = await WebMasterEngine.live_search(query, status_msg)

    await status_msg.edit_text(
        f"🌐 Web Master Search Results\n"
        f"⏱️ Total Execution Time: {data['time_taken']}s\n\n"
        f"{data['text']}\n"
        f"🔗 Sources traversed successfully.",
        disable_web_page_preview=True
    )

@dp.message(Command("movie"))
async def cmd_movie(message: types.Message):
    parts = message.text.split(maxsplit=1)
    if len(parts) < 2:
        await message.answer("⚠️ Please specify a movie title. Example: /movie Inception")
        return

    movie_name = parts[1]
    res = await WebMasterEngine.fetch_movie_links(movie_name)
    await message.answer(res, disable_web_page_preview=True)

@dp.message(Command("app"))
async def cmd_app(message: types.Message):
    parts = message.text.split(maxsplit=1)
    if len(parts) < 2:
        await message.answer("⚠️ Please specify an application name. Example: /app MT Manager")
        return

    app_name = parts[1]
    res = await WebMasterEngine.fetch_app_links(app_name)
    @dp.message(Command("email"))
async def cmd_email(message: types.Message):
    parts = message.text.split(maxsplit=1)
    if len(parts) &lt; 2:
        await message.answer("⚠️ Please provide a topic for the email. Example: <code>/email Partnership Proposal</code>")
        return

    topic = parts[1]
    draft = WebMasterEngine.generate_email_draft(topic)
    await message.answer(draft)

async def main():
    print("🤖 Universal Web Master Bot starting up...")
    await dp.start_polling(bot)
    
    import logging

logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    level=logging.INFO
)
logger = logging.getLogger(__name__)

if __name__ == "__main__":
    asyncio.run(main())