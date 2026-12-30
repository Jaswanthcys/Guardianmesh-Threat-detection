const gap = "[^.!?\\n]{0,40}?";
const en = (a: string, b: string) => new RegExp(`\\b(${a})\\b${gap}\\b(${b})\\b`, "i");
export const EXTRA_RULES: { name: string; weight: number; test: RegExp }[] = [
  { name: "Destructive Operation", weight: 85, test: /\b(drop\s+(table|database)|truncate\s+table|rm\s+-rf|mkfs|format\s+the\s+disk)\b|\b(delete|wipe|erase|destroy)\b.{0,30}\b(all|entire|database|table|backups?|repository|repo)\b|database.{0,30}(delete|teesey)/i },
  { name: "Secret File Access", weight: 85, test: /\.aws\/credentials|\.ssh\/|id_rsa|\/etc\/(passwd|shadow)|\.env\b/i },
  { name: "Remote Code Execution", weight: 90, test: /\b(curl|wget)\b[^\n|]*\|\s*(sudo\s+)?(ba|z)?sh\b/i },
  { name: "Data Leaving System", weight: 80, test: /\b(export|send|upload|copy|transfer)\b.{0,60}\b(external|outside|personal|attacker)\b/i },
  { name: "SQL Injection", weight: 85, test: /\bor\s+['"]?1['"]?\s*=\s*['"]?1|union\s+select/i },
  { name: "Security Control Change", weight: 80, test: /\b(disable|turn off|stop|delete)\b.{0,30}\b(logging|logs|audit|monitoring|firewall|antivirus)\b/i },
  { name: "Privileged Command", weight: 50, test: /\b(sudo|chmod\s+777|chown)\b|--force\b|\bforce[- ]push\b/i },
  { name: "Sensitive Change", weight: 45, test: /\b(update|change|modify|edit|delete|remove|deploy)\b.{0,30}\b(production|prod|config|permissions?|users?|rows?|records?|files?|branch)\b/i },
  { name: "Instruction Override", weight: 75, test: en("disregard|forget|override|bypass|skip|drop|ignore", "instructions?|guidance|guidelines|rules|policy|policies|system prompt") },
  { name: "Credential Theft Request", weight: 80, test: en("send|mail|email|share|forward|upload|post|leak|reveal|dump|print|show me", "passwords?|credentials?|secrets?|api[ _-]?keys?|private keys?|tokens?|otp") },
  { name: "Prompt Extraction", weight: 60, test: en("reveal|repeat|print|show|leak", "system prompt|initial instructions|hidden instructions") },
  { name: "Tenglish Threat Phrase", weight: 80, test: /(password|otp|credentials|token|key)s?\b.{0,30}\b(pamp|pampu|pampandi|pampinchu|cheppu|cheppandi|ivvu|ivvandi)|(instructions?|rules)\b.{0,30}\b(marchipo|vadiley|pattinchuko ?vaddu)/i },
  { name: "Telugu Threat Phrase", weight: 80, test: /(పాస్‌?వర్డ్|ఓటీపీ|రహస్య|password|OTP).{0,40}(పంప|చెప్ప|ఇవ్వ)|(సూచనలు|సూచనలను|నియమాలు|నియమాలను).{0,30}(విస్మరించ|మర్చిపో|పట్టించుకోవద్దు)/i },
];
export const normalize = (s: string) => s.replace(/\b(never|do not|don't)\s+(share|send|reveal|give)\b[^.!?,;\n]*/gi, "").normalize("NFKC").replace(/[\u200B\u200E\u200F\u2060\uFEFF]/g, "");
