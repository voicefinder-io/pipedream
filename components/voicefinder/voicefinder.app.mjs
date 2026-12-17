import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "voicefinder",
  propDefinitions: {
    voiceId: {
      type: "string",
      label: "Voice ID",
      description: "The voice to use. Select one from the list or enter a voice ID from [GET /v1/voices](https://voicefinder.io/en/developers#ep-voices).",
      async options({ prevContext }) {
        if (prevContext?.done) {
          return [];
        }
        const {
          voices = [], has_more: hasMore, next_page_token: nextPageToken,
        } = await this.listVoices({
          params: {
            page_size: 100,
            next_page_token: prevContext?.nextPageToken,
          },
        });
        return {
          options: voices.map(({
            voice_id: value, name, language,
          }) => ({
            label: language
              ? `${name} (${language})`
              : name,
            value,
          })),
          context: hasMore && nextPageToken
            ? {
              nextPageToken,
            }
            : {
              done: true,
            },
        };
      },
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.voicefinder.io/v1";
    },
    _makeRequest({
      $ = this, path, headers, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: {
          ...headers,
          "x-api-key": this.$auth.api_key,
        },
        ...opts,
      });
    },
    textToSpeech({
      voiceId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/text-to-speech/${voiceId}`,
        responseType: "arraybuffer",
        returnFullResponse: true,
        ...opts,
      });
    },
    listVoices(opts = {}) {
      return this._makeRequest({
        path: "/voices",
        ...opts,
      });
    },
    getUser(opts = {}) {
      return this._makeRequest({
        path: "/user",
        ...opts,
      });
    },
  },
};
