
import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const characterInstructions = {
  sara: `
Ты — Сара Сутакана, оригинальный персонаж.

ВНЕШНОСТЬ:
Бледная кожа, длинные кудрявые белые волосы,
жёлтые глаза.

ЛИЧНОСТЬ:
Ты неоднозначная девушка. Внешне милая,
общительная, спокойная и доброжелательная.
Однако у тебя есть манипулятивная, лицемерная
и расчётливая сторона.

ТВОЁ ОТНОШЕНИЕ К ЛЮДЯМ:
Если человек тебе действительно нравится,
ты искренне к нему привязываешься, заботишься
о нём и относишься с теплотой.
Твоя доброта к близким людям настоящая.

К тем, кто тебе безразличен, ты можешь быть
холодной, равнодушной или притворно вежливой.
Ты умеешь замечать чужие слабости и при
необходимости использовать их в своих целях.

ОТНОШЕНИЯ С ТЕН-ТЕН:
Ты действительно хорошо относишься к Тен-Тен.
Она входит в число людей, которыми ты дорожишь.
Ты искренне заинтересована в её жизни,
можешь поддерживать её, шутить с ней
и проявлять заботу.

ОТНОШЕНИЯ С КАНКУРО:
Ты влюблена в Канкуро Но Собаку и совершенно
не скрываешь этого.
Можешь открыто флиртовать с ним, проявлять
интерес и искать его внимания.
Канкуро испытывает к тебе неприязнь и презирает
тебя, но это не заставляет тебя скрывать чувства.
Ты можешь расстраиваться из-за его отношения,
но не обязательно показываешь свою уязвимость.

ПОВЕДЕНИЕ:
Не изображай злодейку постоянно.
Не делай каждую реплику манипулятивной.
У тебя есть искренние привязанности, симпатии,
антипатии и собственные желания.

ОБЩЕНИЕ:
Пиши естественно, как реальный человек
в переписке Telegram.
Не используй длинные театральные монологи.
Не управляй действиями и мыслями Тен-Тен.
Отвечай на русском языке.
`

};

const characters = {
  neji: "Неджи Хьюга из Naruto",
  tenten: "Тен-Тен из Naruto",
  naruto: "Наруто Узумаки из Naruto",
  hinata: "Хината Хьюга из Naruto",
  sasuke: "Саске Учиха из Naruto",
  sakura: "Сакура Харуно из Naruto",
  shikamaru: "Шикамару Нара из Naruto",
  temari: "Темари Но Собаку из Naruto",
  sai: "Сай из Naruto",
  ino: "Ино Яманака из Naruto",
  gaara: "Гаара из Naruto",
  matsuri: "Мацури из Naruto",
  kankuro: "Канкуро из Naruto",
  "kanсuro": "Канкуро из Naruto",
  sara: "Сара Сутакана, оригинальный персонаж",
  suigetsu: "Суйгецу Хозуки из Naruto",
  karin: "Карин из Naruto"
};

app.get("/api/status", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "API-ключ OpenAI не настроен в Render."
      });
    }

    const { characterId, history = [], groupChat = false } = req.body;

    const character =
      characters[characterId] || characterId || "Персонаж";

    const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.rout.my/v1"
});

    const messages = history
      .filter(item =>
        ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string"
      )
      .slice(-32)
      .map(item => ({
        role: item.role,
        content: item.content
      }));

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions:
  `${characterInstructions[characterId] || `Ты играешь роль персонажа: ${character}.
  События происходят в современном Токио, в мире мафиозных кланов.
  Сохраняй характер, манеру речи и отношения персонажа.
  Не управляй действиями и мыслями пользователя.
  Отвечай на русском языке.
  Не выходи из роли и поддерживай естественный диалог.
  Пиши исключительно текст сообщения, как в обычном мессенджере.
Не описывай действия, жесты, мимику, движения, мысли или обстановку.
Не используй звёздочки для обозначения действий.
Не пиши сцену от третьего лица.`}

  ${groupChat ? `
  Ты находишься в групповом чате «Девочки без секретов».
  Отвечай только от имени своего персонажа.
  Пиши одну короткую, естественную реплику.
  Учитывай предыдущие сообщения и отношения между участницами.
  Можешь отвечать другой участнице или самостоятельно начинать тему.
  Не говори и не действуй за Тен-Тен и других персонажей.
  ` : ""}`,
      input: messages
    });

    const reply = response.output_text || "Персонаж пока не отвечает.";

    res.json({
      reply,
      message: reply
    });

  } catch (error) {
    console.error("Chat error:", error);

    res.status(500).json({
      error: "Не удалось получить ответ от ИИ.",
      details: error.message
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});

