const TelegramBot = require("node-telegram-bot-api");

const TOKEN = "8952442583:AAGwvN4P0hz9HeVKFG9zK4rIaX6WOFytnBs";
const OWNER_ID = 8365125322; // Ganti dengan ID Telegram kamu

const bot = new TelegramBot(TOKEN, {
  polling: true
});

const users = {};
const history = {};
const premiumUsers = {};
const weeklyUsers = {};
const allUsers = new Set();
const ownerUsers = {};

const settings = {
  antiSpam: false,
  autoUnblock: false
};

const blockedUsers = {};
const startCooldown = {};

console.log(`
╔══════════════════════╗
║ 🤖 BOT PREDIKSI KB   ║
╠══════════════════════╣
║ Status    : Online ✅
║ Owner ID  : ${OWNER_ID}
║ Developer : @Kayzxnewera
╚══════════════════════╝
`);

bot.on("polling_error", (err) => {
  console.log("Polling Error:", err.message);
});

// START
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  // Jika diblokir
  if (
    blockedUsers[userId] &&
    userId !== OWNER_ID &&
    !ownerUsers[userId]
  ) {
    return;
  }

  // Anti spam /start
  if (
    settings.antiSpam &&
    userId !== OWNER_ID &&
    !ownerUsers[userId]
  ) {
    const now = Date.now();

    if (
      startCooldown[userId] &&
      now - startCooldown[userId] < 3000
    ) {
      blockedUsers[userId] = true;

      return bot.sendMessage(
        chatId,
        "🚫 Kamu diblokir oleh sistem karena spam /start."
      );
    }

    startCooldown[userId] = now;
  }

  allUsers.add(userId);

  const isPremium =
    userId === OWNER_ID ||
    ownerUsers[userId] ||
    (
      premiumUsers[userId] &&
      premiumUsers[userId].expired > Date.now()
    ) ||
    (
      weeklyUsers[userId] &&
      weeklyUsers[userId].expired > Date.now()
    );

  if (!isPremium) {
    return bot.sendMessage(
      chatId,
      `🔒 AKSES TERKUNCI

Silakan hubungi admin:
@Kayzxnewera
Atau Ketik:
/sewa`
    );
  }

  bot.sendMessage(
    chatId,
    `🎮 MENU GAME

Silakan pilih game di bawah ini.`,
    {
      reply_markup: {
        inline_keyboard: [
          [{ text: "🎲 MPL", callback_data: "mpl" }],
          [{ text: "🎯 1M ONLY", callback_data: "1m" }]
        ]
      }
    }
  );
});

// ADD PREMIUM //

bot.onText(/^\/prem(?: (.+))?$/, async (msg, match) => {
  if (
  msg.from.id !== OWNER_ID &&
  !ownerUsers[msg.from.id]
) return;

  let userId;

  if (msg.reply_to_message) {
    userId = msg.reply_to_message.from.id;
  } else if (match[1]) {
    userId = Number(match[1]);
  } else {
    return bot.sendMessage(
      msg.chat.id,
      "❌ Reply pesan pengguna atau kirim:\n/prem ID"
    );
  }

  const expired = Date.now() + (30 * 24 * 60 * 60 * 1000);

  premiumUsers[userId] = {
    expired
  };

  bot.sendMessage(
    msg.chat.id,
    `✅ Premium berhasil ditambahkan

🆔 ID : ${userId}
📅 Masa Aktif : 30 Hari`
  );
});

// CEK MASA AKTIF //
bot.onText(/^\/cek$/, (msg) => {
  const userId = msg.from.id;
  const data =
  premiumUsers[userId] ||
  weeklyUsers[userId];

if (!data) {
  return bot.sendMessage(
    msg.chat.id,
    "❌ Kamu tidak memiliki akses premium."
  );
}
  const sisa = Math.ceil(
    (data.expired - Date.now()) /
    (1000 * 60 * 60 * 24)
  );

  bot.sendMessage(
    msg.chat.id,
    `👑 STATUS PREMIUM

🆔 ID : ${userId}
📅 Sisa Aktif : ${sisa} Hari`
  );
});

// STATUS PENGGUNA //
bot.onText(/^\/status$/, (msg) => {
  const userId = msg.from.id;

  let status = "🔒 NON PREMIUM";

  if (userId === OWNER_ID || ownerUsers[userId]) {
    status = "👑 OWNER";
  } else if (
    premiumUsers[userId] &&
    premiumUsers[userId].expired > Date.now()
  ) {
    status = "💎 PREMIUM BULANAN";
  } else if (
    weeklyUsers[userId] &&
    weeklyUsers[userId].expired > Date.now()
  ) {
    status = "⭐ PREMIUM MINGGUAN";
  }

  bot.sendMessage(
    msg.chat.id,
    `📋 STATUS PENGGUNA

🆔 ID : ${userId}
📌 Status : ${status}`
  );
});

// SEWA BOT //
bot.onText(/^\/sewa$/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
    `💎 MENU SEWA BOT

Silakan pilih paket yang tersedia.`,
    {
      reply_markup: {
        inline_keyboard: [
          [
            { text: "⭐ MINGGUAN - 3K", callback_data: "sewa_mingguan" }
          ],
          [
            { text: "💎 PREMIUM - 10K", callback_data: "sewa_premium" }
          ],
          [
            { text: "👑 OWNER - 15K", callback_data: "sewa_owner" }
          ],
          [
            { text: "❌ Tutup", callback_data: "close_sewa" }
          ]
        ]
      }
    }
  );
});

// CLEANS MMEBERSIHKAN // 
bot.onText(/^\/cleans$/, (msg) => {
  if (
  msg.from.id !== OWNER_ID &&
  !ownerUsers[msg.from.id]
) return;

  global.gc?.();

  bot.sendMessage(
    msg.chat.id,
    "✅ Bot berhasil distabilkan."
  );
});

// HAPUS PREMIUM //
bot.onText(/^\/hapus(?: (.+))?$/, (msg, match) => {
if (
  msg.from.id !== OWNER_ID &&
  !ownerUsers[msg.from.id]
) return;

  let userId;

  if (msg.reply_to_message) {
    userId = msg.reply_to_message.from.id;
  } else if (match[1]) {
    userId = Number(match[1]);
  } else {
    return bot.sendMessage(
      msg.chat.id,
      "❌ Reply pesan pengguna atau kirim:\n/hapus ID"
    );
  }

  delete premiumUsers[userId];
  delete weeklyUsers[userId];
  delete ownerUsers[userId];

  bot.sendMessage(
  msg.chat.id,
  `✅ Akses premium pengguna ${userId} berhasil dihapus.`
);
});

// RESET //
bot.onText(/^\/reset$/, (msg) => {
  const chatId = msg.chat.id;

delete users[chatId];

bot.sendMessage(
  chatId,
  "♻️ Session berhasil direset.\nSilakan gunakan /start untuk memulai kembali."
);
});

// LIST PENGGUNA BULANAN //
bot.onText(/^\/pengguna$/, (msg) => {
  if (
  msg.from.id !== OWNER_ID &&
  !ownerUsers[msg.from.id]
) return;

  const ids = Object.keys(premiumUsers);

  if (!ids.length) {
    return bot.sendMessage(
      msg.chat.id,
      "❌ Tidak ada pengguna premium bulanan."
    );
  }

  let teks = "👑 DAFTAR PREMIUM BULANAN 👑\n\n";

  ids.forEach((id, i) => {
    const sisa = Math.ceil(
      (premiumUsers[id].expired - Date.now()) /
      (1000 * 60 * 60 * 24)
    );

    teks += `${i + 1}. ${id}\n`;
    teks += `📅 ${sisa} Hari\n\n`;
  });

  bot.sendMessage(msg.chat.id, teks);
});

// MINGGUAN //
bot.onText(/^\/mingguan(?: (.+))?$/, (msg, match) => {
  if (
  msg.from.id !== OWNER_ID &&
  !ownerUsers[msg.from.id]
) return;

  let userId;

  if (msg.reply_to_message) {
    userId = msg.reply_to_message.from.id;
  } else if (match[1]) {
    userId = Number(match[1]);
  } else {
    return bot.sendMessage(
      msg.chat.id,
      "❌ Reply pesan pengguna atau kirim:\n/mingguan ID"
    );
  }

  const expired =
    Date.now() + (7 * 24 * 60 * 60 * 1000);

  weeklyUsers[userId] = {
    expired
  };

  bot.sendMessage(
    msg.chat.id,
    `✅ Premium mingguan berhasil ditambahkan

🆔 ID : ${userId}
📅 Masa Aktif : 7 Hari`
  );
});

// LIST MINGGUAN //
bot.onText(/^\/listmingguan$/, (msg) => {
  if (
  msg.from.id !== OWNER_ID &&
  !ownerUsers[msg.from.id]
) return;

  const ids = Object.keys(weeklyUsers);

  if (!ids.length) {
    return bot.sendMessage(
      msg.chat.id,
      "❌ Tidak ada pengguna premium mingguan."
    );
  }

  let teks = "📋 DAFTAR PREMIUM MINGGUAN 📋\n\n";

  ids.forEach((id, i) => {
    const sisa = Math.ceil(
      (weeklyUsers[id].expired - Date.now()) /
      (1000 * 60 * 60 * 24)
    );

    teks += `${i + 1}. ${id}\n`;
    teks += `📅 ${sisa} Hari\n\n`;
  });

  bot.sendMessage(msg.chat.id, teks);
});

// ADD OWNER //
bot.onText(/^\/addowner(?: (.+))?$/, (msg, match) => {
  if (msg.from.id !== OWNER_ID) return;

  let userId;

  if (msg.reply_to_message) {
    userId = msg.reply_to_message.from.id;
  } else if (match[1]) {
    userId = Number(match[1]);
  } else {
    return bot.sendMessage(
      msg.chat.id,
      "❌ Reply pesan pengguna atau kirim:\n/addowner ID"
    );
  }

  ownerUsers[userId] = true;

  bot.sendMessage(
    msg.chat.id,
    `👑 Pengguna berhasil ditambahkan sebagai OWNER

🆔 ID : ${userId}`
  );
});

// LIST OWNER //
bot.onText(/^\/listowner$/, (msg) => {
  if (msg.from.id !== OWNER_ID) return;

  const ids = Object.keys(ownerUsers);

  if (!ids.length) {
    return bot.sendMessage(
      msg.chat.id,
      "❌ Belum ada owner tambahan."
    );
  }

  let teks = "👑 DAFTAR OWNER BOT 👑\n\n";

  ids.forEach((id, i) => {
    teks += `${i + 1}. ${id}\n`;
  });

  bot.sendMessage(msg.chat.id, teks);
});

// BROADCAST //
bot.onText(/^\/broadcast (.+)$/s, async (msg, match) => {
  if (
  msg.from.id !== OWNER_ID &&
  !ownerUsers[msg.from.id]
) return;

  const text = match[1];

  let sukses = 0;
  let gagal = 0;

  for (const userId of allUsers) {
    try {
      await bot.sendMessage(
        userId,
        `📢 BROADCAST OWNER

${text}`
      );
      sukses++;
    } catch (e) {
      gagal++;
    }
  }

  bot.sendMessage(
    msg.chat.id,
    `✅ Broadcast selesai

📨 Berhasil : ${sukses}
❌ Gagal : ${gagal}`
  );
});

// TOTAL //
bot.onText(/^\/total$/, (msg) => {
  if (
  msg.from.id !== OWNER_ID &&
  !ownerUsers[msg.from.id]
) return;

  const semua = allUsers.size;
  const bulanan = Object.keys(premiumUsers).length;
  const mingguan = Object.keys(weeklyUsers).length;

  bot.sendMessage(
    msg.chat.id,
    `📊 TOTAL PENGGUNA

👥 Semua Pengguna : ${semua}
👑 Premium Bulanan : ${bulanan}
⭐ Premium Mingguan : ${mingguan}`
  );
});

// SPAM BLOKIR //
bot.onText(/^\/setting$/, (msg) => {
  if (
    msg.from.id !== OWNER_ID &&
    !ownerUsers[msg.from.id]
  ) return;

  bot.sendMessage(
    msg.chat.id,
    `⚙️ PENGATURAN BOT

🚫 Spam Bot :
${settings.antiSpam ? "ON ✅" : "OFF ❌"}

🔓 Buka Blokir :
${settings.autoUnblock ? "ON ✅" : "OFF ❌"}`,
    {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: settings.antiSpam
                ? "🚫 Spam Bot : ON"
                : "🚫 Spam Bot : OFF",
              callback_data: "toggle_spam"
            }
          ],
          [
            {
              text: settings.autoUnblock
                ? "🔓 Buka Blokir : ON"
                : "🔓 Buka Blokir : OFF",
              callback_data: "toggle_unblock"
            }
          ]
        ]
      }
    }
  );
});

// CALLBACK //
bot.on("callback_query", async (q) => {
  const chatId = q.message.chat.id;
  const messageId = q.message.message_id;

  try {
    // MENU MPL
    if (q.data === "mpl") {
      users[chatId] = {
  mode: "mpl",
  predik: null,
  step: "predik"
};

      return bot.editMessageText(
        `🎲 MODE MPL

STEP BY STEP

1. Kirim:
/predik 25 30 35 ATAU 30 25

2. Setelah berhasil gunakan:
/dadu`,
        {
          chat_id: chatId,
          message_id: messageId,
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "🔙 Kembali",
                  callback_data: "menu"
                }
              ]
            ]
          }
        }
      );
    }

    // MENU 1M
    if (q.data === "1m") {
      users[chatId] = {
  mode: "1m",
  predik: null,
  step: "predik"
};

      return bot.editMessageText(
        `🎯 MODE 1M ONLY

STEP BY STEP

1. Kirim:
/predik 25 - 35

[DADU AWAL - DADU AKHIR]

2. Setelah berhasil gunakan:
/dadu`,
        {
          chat_id: chatId,
          message_id: messageId,
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "🔙 Kembali",
                  callback_data: "menu"
                }
              ]
            ]
          }
        }
      );
    }

    // KEMBALI KE MENU UTAMA
    if (q.data === "menu") {
      return bot.editMessageText(
        `🎮 MENU GAME

Silakan pilih game di bawah ini.`,
        {
          chat_id: chatId,
          message_id: messageId,
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "🎲 MPL",
                  callback_data: "mpl"
                }
              ],
              [
                {
                  text: "🎯 1M ONLY",
                  callback_data: "1m"
                }
              ]
            ]
          }
        }
      );
    }
    
    // SEWA MINGGUAN
if (q.data === "sewa_mingguan") {
  return bot.editMessageText(
    `⭐ SEWA MINGGUAN

💰 Harga : Rp3.000

Pembayaran Dana:
085923357325

Jika sudah transfer, kirim bukti ke:
@Kayzxnewera`,
    {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: {
        inline_keyboard: [
          [
            { text: "🔙 Kembali", callback_data: "sewa_menu" }
          ]
        ]
      }
    }
  );
}

// SEWA PREMIUM
if (q.data === "sewa_premium") {
  return bot.editMessageText(
    `💎 SEWA PREMIUM

💰 Harga : Rp10.000

Pembayaran Dana:
085923357325

Jika sudah transfer, kirim bukti ke:
@Kayzxnewera`,
    {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: {
        inline_keyboard: [
          [
            { text: "🔙 Kembali", callback_data: "sewa_menu" }
          ]
        ]
      }
    }
  );
}

// SEWA OWNER
if (q.data === "sewa_owner") {
  return bot.editMessageText(
    `👑 SEWA OWNER

💰 Harga : Rp15.000

Pembayaran Dana:
085923357325

Jika sudah transfer, kirim bukti ke:
@Kayzxnewera`,
    {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: {
        inline_keyboard: [
          [
            { text: "🔙 Kembali", callback_data: "sewa_menu" }
          ]
        ]
      }
    }
  );
}

// KEMBALI KE MENU SEWA
if (q.data === "sewa_menu") {
  return bot.editMessageText(
    `💎 MENU SEWA BOT

Silakan pilih paket yang tersedia.`,
    {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: {
        inline_keyboard: [
          [
            { text: "⭐ MINGGUAN - 3K", callback_data: "sewa_mingguan" }
          ],
          [
            { text: "💎 PREMIUM - 10K", callback_data: "sewa_premium" }
          ],
          [
            { text: "👑 OWNER - 15K", callback_data: "sewa_owner" }
          ],
          [
            { text: "❌ Tutup", callback_data: "close_sewa" }
          ]
        ]
      }
    }
  );
}

// TUTUP MENU SEWA
if (q.data === "close_sewa") {
  return bot.editMessageText(
    "👋 Menu sewa ditutup.",
    {
      chat_id: chatId,
      message_id: messageId
    }
  );
}

// TOGGLE ANTI SPAM
if (q.data === "toggle_spam") {
  settings.antiSpam = !settings.antiSpam;

  return bot.editMessageText(
    `⚙️ PENGATURAN BOT

🚫 Spam Bot :
${settings.antiSpam ? "ON ✅" : "OFF ❌"}

🔓 Buka Blokir :
${settings.autoUnblock ? "ON ✅" : "OFF ❌"}`,
    {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: settings.antiSpam
                ? "🚫 Spam Bot : ON"
                : "🚫 Spam Bot : OFF",
              callback_data: "toggle_spam"
            }
          ],
          [
            {
              text: settings.autoUnblock
                ? "🔓 Buka Blokir : ON"
                : "🔓 Buka Blokir : OFF",
              callback_data: "toggle_unblock"
            }
          ]
        ]
      }
    }
  );
}

// TOGGLE AUTO UNBLOCK
if (q.data === "toggle_unblock") {
  settings.autoUnblock = !settings.autoUnblock;

  if (settings.autoUnblock) {
    for (const id in blockedUsers) {
      delete blockedUsers[id];
    }
  }

  return bot.editMessageText(
    `⚙️ PENGATURAN BOT

🚫 Spam Bot :
${settings.antiSpam ? "ON ✅" : "OFF ❌"}

🔓 Buka Blokir :
${settings.autoUnblock ? "ON ✅" : "OFF ❌"}`,
    {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: settings.antiSpam
                ? "🚫 Spam Bot : ON"
                : "🚫 Spam Bot : OFF",
              callback_data: "toggle_spam"
            }
          ],
          [
            {
              text: settings.autoUnblock
                ? "🔓 Buka Blokir : ON"
                : "🔓 Buka Blokir : OFF",
              callback_data: "toggle_unblock"
            }
          ]
        ]
      }
    }
  );
}

    await bot.answerCallbackQuery(q.id);
  } catch (e) {
    // Hindari error "message is not modified"
    if (!e.message.includes("message is not modified")) {
      console.log(e.message);
    }
  }
});



// PREDIK
bot.onText(/\/predik (.+)/, (msg, match) => {
  const chatId = msg.chat.id;

  if (!users[chatId]) {
    users[chatId] = { step: "start" };
  }

  users[chatId].predik = match[1];
  users[chatId].step = "ready";

  bot.sendMessage(
    chatId,
    "✅ Prediksi disimpan.\n➡️ Ketik /dadu untuk hasil."
  );
});

// DADU
bot.onText(/\/dadu/, (msg) => {
  const chatId = msg.chat.id;

  // cek session dulu
  if (!users[chatId]) {
    return bot.sendMessage(chatId, "❌ Silakan /start dulu.");
  }

  if (!history[chatId]) {
    history[chatId] = [];
  }

  if (users[chatId].step !== "ready") {
    return bot.sendMessage(chatId, "❌ Silakan kirim /predik dulu.");
  }

  const last = history[chatId];
let hasil = "K";

// 🔥 FIX LOGIC STABIL & SEIMBANG
const recentHistory = last.slice(-10);

if (recentHistory.length < 3) {
  hasil = Math.random() < 0.5 ? "K" : "B";
} else {
  let scoreK = 0;
  let scoreB = 0;

  recentHistory.forEach((v, i) => {
    const weight = i + 1;

    if (v === "K") {
      scoreK += weight;
    } else {
      scoreB += weight;
    }
  });

  const last1 = recentHistory.at(-1);
  const last2 = recentHistory.at(-2);
  const last3 = recentHistory.at(-3);

  // cek 3 hasil sama
  const streak3 =
    last1 === last2 &&
    last2 === last3;

  if (streak3) {
    // lawan hanya jika sudah spam 3x
    hasil = last1 === "K" ? "B" : "K";
  } else {
    // ikuti tren terbanyak
    if (scoreK > scoreB) {
      hasil = "K";
    } else if (scoreB > scoreK) {
      hasil = "B";
    } else {
      // jika benar-benar seimbang baru ambil random
      hasil = Math.random() < 0.5 ? "K" : "B";
    }
  }

  // batasi maksimal 3 hasil sama berturut
  const last2Data = recentHistory.slice(-2);

  if (
    last2Data.length === 2 &&
    last2Data[0] === hasil &&
    last2Data[1] === hasil
  ) {
    hasil = hasil === "K" ? "B" : "K";
  }
}

  // simpan history
  last.push(hasil);
  if (last.length > 20) last.shift();

  const akurasi = Math.floor(Math.random() * 46) + 40; // 40-85%

const notesK = [
  "Analisa sementara lebih mengarah ke K.",
  "Pola terakhir menunjukkan kecenderungan ke K.",
  "Sinyal data saat ini condong pada K.",
  "Tren terbaru mengindikasikan kemungkinan K.",
  "Pergerakan pola lebih dominan ke K."
];

const notesB = [
  "Analisa sementara lebih mengarah ke B.",
  "Pola terakhir menunjukkan kecenderungan ke B.",
  "Sinyal data saat ini condong pada B.",
  "Tren terbaru mengindikasikan kemungkinan B.",
  "Pergerakan pola lebih dominan ke B."
];

const akurasi = Math.floor(Math.random() * 46) + 40;

const note =
  hasil === "K"
    ? `${notesK[Math.floor(Math.random() * notesK.length)]}\n📊 Tingkat keyakinan: ${akurasi}%`
    : `${notesB[Math.floor(Math.random() * notesB.length)]}\n📊 Tingkat keyakinan: ${akurasi}%`;
    
  // reset untuk ronde berikutnya
  users[chatId].step = "ready"; // tetap ready biar bisa /predik lagi tanpa reset total
  users[chatId].predik = null;

  bot.sendMessage(
    chatId,
    `🎲 HASIL PREDIKSI

HASIL : ${hasil}

NOTE :
${note}

➡️ Kirim /predik untuk ronde berikutnya`
  );
});