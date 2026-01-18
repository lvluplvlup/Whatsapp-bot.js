const fs = require("fs")
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys")

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth")

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: true
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return

    const text = msg.message.conversation || msg.message.extendedTextMessage?.text
    const commands = JSON.parse(fs.readFileSync("commands.json", "utf8"))

    // أمر !VDD
    if (text.startsWith("!VDD")) {
      const data = text.slice(4).trim() // يشيل !VDD
      if (!data.includes(":")) {
        await sock.sendMessage(msg.key.remoteJid, { text: "❌ الرجاء إرسال المعلومات بالشكل الصحيح: UID:password" })
        return
      }
      await sock.sendMessage(msg.key.remoteJid, { text: commands["!VDD"] })
      return
    }

    // أمر !add
    if (text.startsWith("!add")) {
      const data = text.slice(4).trim()
      if (!data.includes(":")) {
        await sock.sendMessage(msg.key.remoteJid, { text: "❌ الرجاء إرسال المعلومات بالشكل الصحيح: friend:UID" })
        return
      }
      await sock.sendMessage(msg.key.remoteJid, { text: commands["!add"] })
      return
    }

    // أوامر أخرى
    if (commands[text]) {
      await sock.sendMessage(msg.key.remoteJid, { text: commands[text] })
      return
    }

    // رسالة افتراضية إذا الأمر غير معروف
    await sock.sendMessage(msg.key.remoteJid, { text: "❌ أمر غير معروف، استخدم !help لعرض الأوامر" })
  })

  console.log("🤖 Bot is running...")
}

startBot()