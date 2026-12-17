import fs from "fs";
import voicefinder from "../../voicefinder.app.mjs";

export default {
  key: "voicefinder-generate-speech",
  name: "Generate Speech",
  description: "Converts text into speech with a Voicefinder voice and saves the audio file to `/tmp`. [See the documentation](https://voicefinder.io/en/developers#ep-tts)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    voicefinder,
    voiceId: {
      propDefinition: [
        voicefinder,
        "voiceId",
      ],
    },
    text: {
      type: "string",
      label: "Text",
      description: "The text to convert into speech (up to 10,000 characters). Emotion tags in square brackets such as `[cheerful]` or `[whispers]` are supported.",
    },
    language: {
      type: "string",
      label: "Language",
      description: "Language code of the text, such as `es`, `en` or `fr`. Detected automatically if omitted.",
      optional: true,
    },
    outputFormat: {
      type: "string",
      label: "Output Format",
      description: "Audio format of the file.",
      options: [
        "mp3",
        "wav",
      ],
      default: "mp3",
      optional: true,
    },
    speed: {
      type: "string",
      label: "Speed",
      description: "Speaking speed, from `0.85` to `1.25`. Defaults to `1`.",
      optional: true,
    },
    seed: {
      type: "integer",
      label: "Seed",
      description: "Fixed seed to make a take reproducible.",
      optional: true,
      min: 0,
    },
    syncDir: {
      type: "dir",
      accessMode: "write",
      sync: true,
    },
  },
  async run({ $ }) {
    const outputFormat = this.outputFormat || "mp3";
    const data = {
      text: this.text,
      output_format: outputFormat,
      language: this.language,
      seed: this.seed,
    };
    if (this.speed) {
      const speed = parseFloat(this.speed);
      if (Number.isNaN(speed) || speed < 0.85 || speed > 1.25) {
        throw new Error("Speed must be a number between 0.85 and 1.25");
      }
      data.voice_settings = {
        speed,
      };
    }

    const response = await this.voicefinder.textToSpeech({
      $,
      voiceId: this.voiceId,
      data,
    });

    const requestId = response.headers?.["x-request-id"] || Date.now();
    const filePath = `/tmp/voicefinder-${requestId}.${outputFormat}`;
    fs.writeFileSync(filePath, Buffer.from(response.data));

    $.export("$summary", `Successfully generated speech and saved it to ${filePath}`);
    return {
      filePath,
      requestId: response.headers?.["x-request-id"],
    };
  },
};
