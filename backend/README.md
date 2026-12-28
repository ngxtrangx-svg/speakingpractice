# Azure Speech + GPT assessment service

The GitHub Pages site is static. Deploy this directory as a Node.js 22 Azure Functions v4 app (Flex Consumption or another plan that supports the timeout). Do not commit any keys. Set Function App application settings:
- AZURE_SPEECH_KEY
- AZURE_SPEECH_REGION
- OPENAI_API_KEY
- OPENAI_MODEL (optional; defaults to gpt-4.1-mini, structured output)
- ENABLE_US_PROSODY=true (optional; runs a second paid US assessment for prosody and phoneme labels; never treat US vs UK accent differences as errors)

Install dependencies with npm install. From backend/, deploy with Azure Functions Core Tools: func azure functionapp publish YOUR_APP (after creating the Function App and signing into the authorised Azure account). Configure CORS in Azure Portal to allow https://ngxtrangx-svg.github.io; do not allow *. Obtain the assess function-specific key (not host master key) and HTTPS endpoint /api/assess. On Speaking Part 1 enter these in Kết nối Azure + GPT. The key is held only in memory for this browser tab. This is intended for personal testing; for a class/public site use a proper authenticated API gateway, per-user quotas, rate limits and spending limits before sharing access. Function key is not a user identity and CORS is not access control.

Incoming audio is mono 16 kHz signed PCM data from the microphone recording (max 120 s). Server sends audio to Azure Speech and recognized words and acoustic features to OpenAI. Azure generates the UK sample MP3. Do not log recordings, transcripts, or credentials. Provider retention and billing are governed by the configured accounts. The endpoint returns approximate IELTS practice bands, not official or calibrated results. Azure prosody/phoneme labels are en-US only; en-GB gives word accuracy/timing and phoneme scores where supported. GPT receives the optional US supplemental pass as distinct evidence. No account, resource, secret, or live deployment is supplied by GitHub Pages.

Manual smoke test after configuring: record 20–40 seconds in Speaking Part 1 and stop; verify transcript, scores, correction clips, improved answer, sample audio. Test no-speech, expired key, unsupported topics, and >30-second recordings. A failed request must not delete the local recording.
