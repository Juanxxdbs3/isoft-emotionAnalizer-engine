import { pipeline } from "@xenova/transformers";

let pipe = null;

// El modelo se carga una sola vez al primer request
const getModel = async () => {
  if (!pipe) {
    console.log("Cargando modelo NLP...");
    pipe = await pipeline("sentiment-analysis");
    console.log("Modelo listo.");
  }
  return pipe;
};

export const analyzeSentiment = async (req, res) => {
  const { text } = req.body;

  if (!text || text.trim() === "") {
    return res.status(400).json({ error: "El campo text es requerido" });
  }

  try {
    const model = await getModel();
    const result = await model(text);
    res.json({
      text,
      label: result[0].label,
      score: result[0].score,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al procesar el texto" });
  }
};
