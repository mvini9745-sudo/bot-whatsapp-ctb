export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).json({ ok: true, status: "Bot CT Brotherhood ativo" });
  }

  try {
    const body = req.body || {};
    const event = String(body.event || "").toUpperCase();
    const data = body.data || {};
    const key = data.key || {};

    if (key.fromMe) return res.status(200).json({ ignored: "fromMe" });

    const remoteJid = key.remoteJid || "";
    if (!remoteJid || remoteJid.endsWith("@g.us")) {
      return res.status(200).json({ ignored: "group_or_empty" });
    }

    if (event && event !== "MESSAGES_UPSERT") {
      return res.status(200).json({ ignored: event });
    }

    const texto = (
      data.message?.conversation ||
      data.message?.extendedTextMessage?.text ||
      ""
    ).trim().toLowerCase();

    if (!texto) {
      return res.status(200).json({ ignored: "no_text" });
    }

    let resposta =
      "Fala! Bem-vindo ao CT Brotherhood. Manda:\n*1* - Horários\n*2* - Mensalidade\n*3* - Endereço";

    if (texto === "1") {
      resposta = "Nossos treinos acontecem de segunda a sábado. Qual turma você procura (adulto ou kids)?";
    } else if (texto === "2") {
      resposta = "Para valores e planos atualizados, é só me dizer se você prefere Gi ou No-Gi que já te passo!";
    } else if (texto === "3") {
      resposta = "Estamos na Tv. Bom Jardim, 1741 - Jurunas, Belém - PA.";
    }

    const baseUrl = (process.env.EVOLUTION_URL || "").replace(/\/+$/, "");
    const apiKey = (process.env.EVOLUTION_API_KEY || "").trim();
    const instance = (process.env.EVOLUTION_INSTANCE || "ct-brotherhood").trim();

    const resp = await fetch(`${baseUrl}/message/sendText/${instance}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: apiKey,
      },
      body: JSON.stringify({
        number: remoteJid,
        text: resposta,
      }),
    });

    const retorno = await resp.text();
    if (!resp.ok) {
      console.error("Erro Evolution:", resp.status, retorno);
      return res.status(502).json({ ok: false, status: resp.status, retorno });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Falha:", err);
    return res.status(500).json({ ok: false, error: String(err) });
  }
}
