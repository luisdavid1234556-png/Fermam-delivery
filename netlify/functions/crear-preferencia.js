const https = require("https");

exports.handler = async function(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const { total, ordenNum, firebaseKey, netlifyUrl } = JSON.parse(event.body);
  const ACCESS_TOKEN = "APP_USR-1709617086983232-052210-359aefcf31d4ba967d11c4690569242c-3420219688";

  const preferencia = {
    items: [{
      id: "pedido-fermam",
      title: "Pedido Fermam Delivery " + ordenNum,
      quantity: 1,
      unit_price: total,
      currency_id: "PEN"
    }],
    back_urls: {
      success: netlifyUrl + "?pago=ok&fk=" + firebaseKey,
      failure: netlifyUrl + "?pago=error",
      pending: netlifyUrl + "?pago=pendiente"
    },
    auto_return: "approved",
    metadata: { firebase_key: firebaseKey, orden: ordenNum }
  };

  return new Promise((resolve) => {
    const data = JSON.stringify(preferencia);
    const options = {
      hostname: "api.mercadopago.com",
      path: "/checkout/preferences",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + ACCESS_TOKEN,
        "Content-Length": Buffer.byteLength(data)
      }
    };

    const req = https.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => { body += chunk; });
      res.on("end", () => {
        try {
          const parsed = JSON.parse(body);
          resolve({
            statusCode: 200,
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
            body: JSON.stringify({ init_point: parsed.init_point, id: parsed.id })
          });
        } catch(e) {
          resolve({ statusCode: 500, body: JSON.stringify({ error: "Parse error" }) });
        }
      });
    });

    req.on("error", (e) => {
      resolve({ statusCode: 500, body: JSON.stringify({ error: e.message }) });
    });

    req.write(data);
    req.end();
  });
};
