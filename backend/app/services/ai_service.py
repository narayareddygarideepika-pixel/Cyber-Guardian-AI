import uuid
from typing import Optional
from openai import AsyncOpenAI
from app.core.config import settings


class AIService:
    def __init__(self):
        self.client = AsyncOpenAI(
            api_key=settings.OPENAI_API_KEY,
            timeout=30.0,        # ← FIX: 30s hard timeout on ALL OpenAI calls
            max_retries=1,       # ← FIX: retry once on transient errors
        )
        self.model = settings.OPENAI_MODEL
        self._conversations: dict = {}

    async def explain_fraud(self, message: str, indicators: list, risk_score: float) -> str:
        try:
            prompt = (
                f'You are a cybersecurity expert. Analyze this message for fraud:\n\n'
                f'Message: "{message[:500]}"\n'
                f'Risk Score: {risk_score}/100\n'
                f'Indicators: {", ".join(indicators) if indicators else "None"}\n\n'
                f'Provide a concise 2-3 sentence explanation of why this message is '
                f'{"suspicious" if risk_score > 40 else "safe"}. Be factual and professional.'
            )
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=200,
                temperature=0.3,
            )
            return response.choices[0].message.content
        except Exception:
            return self._fallback_fraud_explanation(risk_score > 40, indicators, risk_score)

    async def explain_phishing(self, url: str, patterns: list, risk_score: float) -> str:
        try:
            prompt = (
                f'You are a cybersecurity expert analyzing a URL for phishing.\n\n'
                f'URL: {url}\nRisk Score: {risk_score}/100\n'
                f'Suspicious Patterns: {", ".join(patterns) if patterns else "None"}\n\n'
                f'Provide a clear 2-3 sentence explanation of the URL safety status.'
            )
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=200,
                temperature=0.3,
            )
            return response.choices[0].message.content
        except Exception:
            if risk_score > 40:
                return f"This URL shows {len(patterns)} phishing indicators (score: {risk_score}/100). It may be designed to steal credentials. Do not visit this URL."
            return "This URL appears safe based on our analysis. No major phishing patterns were detected."

    async def chat(self, message: str, conversation_id: Optional[str] = None) -> dict:
        if not conversation_id:
            conversation_id = str(uuid.uuid4())

        if conversation_id not in self._conversations:
            self._conversations[conversation_id] = [
                {
                    "role": "system",
                    "content": (
                        "You are an expert AI Security Coach for Cyber Guardian AI. You help users with:\n"
                        "1. Cybersecurity guidance and best practices\n"
                        "2. Career advice in cybersecurity (SOC Analyst, Ethical Hacker, Penetration Tester, etc.)\n"
                        "3. Certifications (CEH, CISSP, CompTIA Security+, OSCP, etc.)\n"
                        "4. Explaining security concepts clearly\n"
                        "5. Incident response guidance\n"
                        "6. Threat awareness and protection\n\n"
                        "Be concise, professional, and practical. Use bullet points when listing items.\n"
                        "Always prioritize user safety. Never provide guidance that could be used maliciously."
                    )
                }
            ]

        self._conversations[conversation_id].append({"role": "user", "content": message})

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=self._conversations[conversation_id][-20:],
                max_tokens=600,
                temperature=0.7,
            )
            reply = response.choices[0].message.content
        except Exception:
            reply = self._fallback_chat_response(message)

        self._conversations[conversation_id].append({"role": "assistant", "content": reply})

        # Cap history to avoid memory growth
        if len(self._conversations[conversation_id]) > 40:
            self._conversations[conversation_id] = (
                self._conversations[conversation_id][:1] +
                self._conversations[conversation_id][-30:]
            )

        # Cap total concurrent conversations to avoid memory leak
        if len(self._conversations) > 1000:
            oldest = list(self._conversations.keys())[0]
            del self._conversations[oldest]

        return {"message": reply, "conversation_id": conversation_id}

    async def generate_roadmap(self, career_path: str) -> dict:
        roadmap_templates = {
            "soc_analyst": {
                "career_path": "SOC Analyst",
                "total_duration": "6-8 months",
                "phases": [
                    {"phase": 1, "title": "Foundations", "items": [
                        {"id": "soc_1_1", "title": "Networking Fundamentals", "description": "TCP/IP, DNS, HTTP, firewalls, routers", "duration": "3 weeks", "level": "beginner", "resources": ["Professor Messer", "CompTIA Network+ guide"], "certifications": ["CompTIA Network+"]},
                        {"id": "soc_1_2", "title": "Operating Systems", "description": "Windows & Linux administration for security", "duration": "3 weeks", "level": "beginner", "resources": ["TryHackMe Linux rooms", "Windows Server docs"], "certifications": []},
                        {"id": "soc_1_3", "title": "Security Basics", "description": "CIA triad, threat landscape, security principles", "duration": "2 weeks", "level": "beginner", "resources": ["CompTIA Security+ guide", "SANS reading room"], "certifications": ["CompTIA Security+"]},
                    ]},
                    {"phase": 2, "title": "SOC Core Skills", "items": [
                        {"id": "soc_2_1", "title": "SIEM Tools", "description": "Splunk, IBM QRadar, Microsoft Sentinel", "duration": "4 weeks", "level": "intermediate", "resources": ["Splunk free training", "Splunk BOTS"], "certifications": ["Splunk Core Certified User"]},
                        {"id": "soc_2_2", "title": "Threat Detection & Analysis", "description": "Log analysis, alert triage, IOC hunting", "duration": "4 weeks", "level": "intermediate", "resources": ["MITRE ATT&CK", "ThreatHunting.net"], "certifications": []},
                        {"id": "soc_2_3", "title": "Incident Response", "description": "IR process, playbooks, evidence handling", "duration": "3 weeks", "level": "intermediate", "resources": ["NIST IR guide", "SANS ICS"], "certifications": ["EC-Council CIH"]},
                    ]},
                    {"phase": 3, "title": "Advanced & Certification", "items": [
                        {"id": "soc_3_1", "title": "Malware Analysis Basics", "description": "Static and dynamic malware analysis", "duration": "3 weeks", "level": "advanced", "resources": ["ANY.RUN sandbox", "MalwareBazaar"], "certifications": []},
                        {"id": "soc_3_2", "title": "Threat Intelligence", "description": "CTI platforms, OSINT, threat actors", "duration": "2 weeks", "level": "advanced", "resources": ["MISP", "OpenCTI", "VirusTotal"], "certifications": ["CompTIA CySA+"]},
                    ]},
                ]
            },
            "ethical_hacker": {
                "career_path": "Ethical Hacker",
                "total_duration": "9-12 months",
                "phases": [
                    {"phase": 1, "title": "Prerequisites", "items": [
                        {"id": "eh_1_1", "title": "Networking Deep Dive", "description": "Protocols, packet analysis, network architecture", "duration": "4 weeks", "level": "beginner", "resources": ["Wireshark docs", "Practical Packet Analysis"], "certifications": ["CompTIA Network+"]},
                        {"id": "eh_1_2", "title": "Linux Mastery", "description": "Command line, scripting, Kali Linux", "duration": "3 weeks", "level": "beginner", "resources": ["OverTheWire: Bandit", "TryHackMe Linux Path"], "certifications": []},
                        {"id": "eh_1_3", "title": "Python for Hacking", "description": "Scripting, automation, tool development", "duration": "4 weeks", "level": "beginner", "resources": ["Black Hat Python book", "HackInScience"], "certifications": []},
                    ]},
                    {"phase": 2, "title": "Core Techniques", "items": [
                        {"id": "eh_2_1", "title": "Reconnaissance", "description": "OSINT, passive/active recon, Shodan", "duration": "3 weeks", "level": "intermediate", "resources": ["OSINT Framework", "Maltego"], "certifications": []},
                        {"id": "eh_2_2", "title": "Vulnerability Scanning", "description": "Nmap, Nessus, OpenVAS", "duration": "3 weeks", "level": "intermediate", "resources": ["Nmap docs", "Nessus essentials"], "certifications": []},
                        {"id": "eh_2_3", "title": "Exploitation", "description": "Metasploit, manual exploitation, web attacks", "duration": "6 weeks", "level": "advanced", "resources": ["HackTheBox", "TryHackMe", "PortSwigger Web Academy"], "certifications": ["CEH", "eJPT"]},
                    ]},
                    {"phase": 3, "title": "Specialization & Cert", "items": [
                        {"id": "eh_3_1", "title": "Web Application Security", "description": "OWASP Top 10, Burp Suite, SQLi, XSS", "duration": "6 weeks", "level": "advanced", "resources": ["PortSwigger Web Academy", "DVWA"], "certifications": []},
                        {"id": "eh_3_2", "title": "Report Writing", "description": "Professional pentest reporting", "duration": "2 weeks", "level": "intermediate", "resources": ["Sample pentest reports on GitHub"], "certifications": ["CEH", "OSCP"]},
                    ]},
                ]
            },
            "penetration_tester": {
                "career_path": "Penetration Tester",
                "total_duration": "12-18 months",
                "phases": [
                    {"phase": 1, "title": "Build the Base", "items": [
                        {"id": "pt_1_1", "title": "Networking & OS Mastery", "description": "Deep networking + Windows/Linux internals", "duration": "6 weeks", "level": "beginner", "resources": ["CompTIA Network+", "TryHackMe Pre-Security"], "certifications": ["CompTIA Network+", "CompTIA Security+"]},
                    ]},
                    {"phase": 2, "title": "Offensive Skills", "items": [
                        {"id": "pt_2_1", "title": "Web Application Pentesting", "description": "OWASP Top 10, Burp Suite Pro, manual testing", "duration": "8 weeks", "level": "intermediate", "resources": ["PortSwigger Web Academy", "OWASP Testing Guide"], "certifications": []},
                        {"id": "pt_2_2", "title": "Network Pentesting", "description": "Internal/external network assessments", "duration": "6 weeks", "level": "intermediate", "resources": ["HackTheBox", "VulnHub"], "certifications": ["eJPT"]},
                        {"id": "pt_2_3", "title": "Active Directory Attacks", "description": "Kerberoasting, Pass-the-Hash, BloodHound", "duration": "6 weeks", "level": "advanced", "resources": ["HackTheBox Pro Labs", "TCM Security AD course"], "certifications": []},
                    ]},
                    {"phase": 3, "title": "OSCP Preparation", "items": [
                        {"id": "pt_3_1", "title": "OSCP Lab Practice", "description": "Offensive Security Proving Grounds, buffer overflows", "duration": "12 weeks", "level": "advanced", "resources": ["Offensive Security PWK course", "TJ Null OSCP list"], "certifications": ["OSCP"]},
                    ]},
                ]
            },
            "security_analyst": {
                "career_path": "Security Analyst",
                "total_duration": "6-9 months",
                "phases": [
                    {"phase": 1, "title": "Security Fundamentals", "items": [
                        {"id": "sa_1_1", "title": "Risk Management", "description": "Risk assessment frameworks, NIST, ISO 27001", "duration": "3 weeks", "level": "beginner", "resources": ["NIST Cybersecurity Framework", "ISO 27001 guide"], "certifications": ["CompTIA Security+"]},
                        {"id": "sa_1_2", "title": "Compliance & Governance", "description": "GDPR, PCI-DSS, HIPAA, SOC2", "duration": "3 weeks", "level": "beginner", "resources": ["ISACA resources", "NIST guides"], "certifications": ["CISA"]},
                    ]},
                    {"phase": 2, "title": "Analysis Skills", "items": [
                        {"id": "sa_2_1", "title": "Vulnerability Management", "description": "Nessus, Qualys, vulnerability prioritization", "duration": "4 weeks", "level": "intermediate", "resources": ["Nessus Essentials", "Qualys VMDR"], "certifications": []},
                        {"id": "sa_2_2", "title": "Security Monitoring", "description": "SIEM, IDS/IPS, log correlation", "duration": "4 weeks", "level": "intermediate", "resources": ["Splunk", "ELK Stack"], "certifications": ["CompTIA CySA+"]},
                    ]},
                    {"phase": 3, "title": "Advanced", "items": [
                        {"id": "sa_3_1", "title": "Threat Intelligence", "description": "CTI, threat actor tracking, IOC analysis", "duration": "3 weeks", "level": "advanced", "resources": ["MISP", "OpenCTI", "MITRE ATT&CK"], "certifications": ["CISM"]},
                    ]},
                ]
            },
            "cloud_security": {
                "career_path": "Cloud Security Engineer",
                "total_duration": "8-10 months",
                "phases": [
                    {"phase": 1, "title": "Cloud Foundations", "items": [
                        {"id": "cs_1_1", "title": "Cloud Platforms", "description": "AWS, Azure, GCP fundamentals", "duration": "4 weeks", "level": "beginner", "resources": ["AWS Cloud Practitioner", "Azure Fundamentals AZ-900"], "certifications": ["AWS Cloud Practitioner", "AZ-900"]},
                        {"id": "cs_1_2", "title": "Security Fundamentals", "description": "CIA triad, network security, IAM", "duration": "3 weeks", "level": "beginner", "resources": ["CompTIA Security+"], "certifications": ["CompTIA Security+"]},
                    ]},
                    {"phase": 2, "title": "Cloud Security Skills", "items": [
                        {"id": "cs_2_1", "title": "AWS Security", "description": "IAM, VPC, KMS, CloudTrail, GuardDuty", "duration": "6 weeks", "level": "intermediate", "resources": ["AWS Security Specialty", "A Cloud Guru"], "certifications": ["AWS Security Specialty"]},
                        {"id": "cs_2_2", "title": "DevSecOps", "description": "CI/CD security, IaC scanning, container security", "duration": "5 weeks", "level": "intermediate", "resources": ["Terraform security", "Docker security best practices"], "certifications": []},
                    ]},
                    {"phase": 3, "title": "Advanced Cloud Security", "items": [
                        {"id": "cs_3_1", "title": "CSPM & CWPP", "description": "Prisma Cloud, Wiz, AWS Security Hub", "duration": "4 weeks", "level": "advanced", "resources": ["Palo Alto PCNSE", "Wiz documentation"], "certifications": ["CCSP", "AWS Security Specialty"]},
                    ]},
                ]
            },
            "threat_hunter": {
                "career_path": "Threat Hunter",
                "total_duration": "10-14 months",
                "phases": [
                    {"phase": 1, "title": "Detection Foundations", "items": [
                        {"id": "th_1_1", "title": "SIEM Mastery", "description": "Splunk, Elastic SIEM, advanced queries", "duration": "5 weeks", "level": "intermediate", "resources": ["Splunk BOTS", "Elastic Security"], "certifications": ["Splunk Core Certified Power User"]},
                        {"id": "th_1_2", "title": "MITRE ATT&CK Framework", "description": "Tactics, techniques, procedures mapping", "duration": "3 weeks", "level": "intermediate", "resources": ["MITRE ATT&CK website", "ATT&CK Navigator"], "certifications": []},
                    ]},
                    {"phase": 2, "title": "Hunting Skills", "items": [
                        {"id": "th_2_1", "title": "Hypothesis-Based Hunting", "description": "Creating and testing threat hypotheses", "duration": "5 weeks", "level": "advanced", "resources": ["SQRRL Threat Hunting whitepaper", "ThreatHunting.net"], "certifications": []},
                        {"id": "th_2_2", "title": "Malware Analysis", "description": "Static/dynamic analysis, sandboxes, YARA rules", "duration": "6 weeks", "level": "advanced", "resources": ["ANY.RUN", "MalwareBazaar", "YARA docs"], "certifications": []},
                        {"id": "th_2_3", "title": "Network Forensics", "description": "Packet analysis, Wireshark, Zeek/Bro", "duration": "4 weeks", "level": "advanced", "resources": ["Wireshark docs", "Zeek documentation"], "certifications": ["GCFE"]},
                    ]},
                    {"phase": 3, "title": "Expert Level", "items": [
                        {"id": "th_3_1", "title": "Cyber Threat Intelligence", "description": "Strategic and tactical CTI, STIX/TAXII", "duration": "4 weeks", "level": "advanced", "resources": ["MISP", "OpenCTI", "STIX docs"], "certifications": ["GCTI"]},
                    ]},
                ]
            },
        }

        template = roadmap_templates.get(career_path)
        if template:
            return template

        # Generic fallback for unknown paths
        return {
            "career_path": career_path.replace("_", " ").title(),
            "total_duration": "6-9 months",
            "phases": [
                {"phase": 1, "title": "Core Foundations", "items": [
                    {"id": f"{career_path}_1_1", "title": "Security Fundamentals", "description": "CIA Triad, security principles, threat landscape", "duration": "4 weeks", "level": "beginner", "resources": ["CompTIA Security+ Study Guide", "SANS Reading Room"], "certifications": ["CompTIA Security+"]},
                    {"id": f"{career_path}_1_2", "title": "Networking Basics", "description": "TCP/IP, protocols, network security", "duration": "3 weeks", "level": "beginner", "resources": ["Professor Messer", "NetworkChuck YouTube"], "certifications": ["CompTIA Network+"]},
                ]},
                {"phase": 2, "title": "Specialization", "items": [
                    {"id": f"{career_path}_2_1", "title": "Domain-Specific Skills", "description": f"Core skills for {career_path.replace('_', ' ')} role", "duration": "8 weeks", "level": "intermediate", "resources": ["TryHackMe", "HackTheBox", "Coursera Security"], "certifications": []},
                    {"id": f"{career_path}_2_2", "title": "Tools & Technologies", "description": "Industry-standard tools and platforms", "duration": "4 weeks", "level": "intermediate", "resources": ["Vendor documentation", "YouTube tutorials"], "certifications": []},
                ]},
                {"phase": 3, "title": "Certification & Portfolio", "items": [
                    {"id": f"{career_path}_3_1", "title": "Certification Prep", "description": "Prepare for industry-recognized certifications", "duration": "6 weeks", "level": "advanced", "resources": ["Udemy", "Cybrary", "SANS courses"], "certifications": ["CISSP", "CEH", "CISM"]},
                ]},
            ]
        }

    def _fallback_fraud_explanation(self, is_fraud: bool, indicators: list, score: float) -> str:
        if is_fraud:
            return (
                f"This message shows {len(indicators)} fraud indicator(s) with a risk score of {score:.0f}/100. "
                "It uses common social engineering tactics to pressure or deceive victims. "
                "Do not engage with this message or share any personal information."
            )
        return (
            "This message appears legitimate based on our analysis. "
            "No significant fraud patterns were detected. "
            "Always verify unexpected requests through official channels."
        )

    def _fallback_chat_response(self, message: str) -> str:
        msg_lower = message.lower()
        if any(w in msg_lower for w in ["phishing", "email", "link", "url"]):
            return (
                "**Phishing Protection Tips:**\n\n"
                "• Always verify the sender's email address carefully\n"
                "• Hover over links before clicking to see the real URL\n"
                "• Never enter credentials on pages reached via email links\n"
                "• Enable 2FA on all important accounts\n"
                "• Use our Phishing Scanner to check suspicious URLs\n\n"
                "Would you like more specific guidance?"
            )
        elif any(w in msg_lower for w in ["password", "credential", "login"]):
            return (
                "**Password Security Best Practices:**\n\n"
                "• Use unique, random passwords (16+ characters) for every account\n"
                "• Enable Two-Factor Authentication (2FA) everywhere possible\n"
                "• Use a reputable password manager (Bitwarden, 1Password, KeePass)\n"
                "• Never reuse passwords across sites\n"
                "• Change passwords immediately if you suspect a breach\n\n"
                "Try our Password Analyzer to test your current passwords!"
            )
        elif any(w in msg_lower for w in ["career", "job", "certif", "soc", "hacker", "pentest", "oscp", "cissp"]):
            return (
                "**Cybersecurity Career Paths:**\n\n"
                "• **SOC Analyst** → Start with CompTIA Security+, then Splunk Core\n"
                "• **Ethical Hacker** → Study CEH or go straight for OSCP\n"
                "• **Cloud Security** → AWS Security Specialty or CCSP\n"
                "• **Penetration Tester** → OSCP is the gold standard\n"
                "• **Threat Hunter** → CySA+, Splunk, MITRE ATT&CK\n\n"
                "Use our **Roadmap Builder** for a detailed, personalized learning plan!"
            )
        elif any(w in msg_lower for w in ["malware", "virus", "ransomware", "trojan"]):
            return (
                "**Malware Protection Guide:**\n\n"
                "• Keep all software and OS updated — patches fix exploits\n"
                "• Use reputable antivirus/EDR (Windows Defender is good for most users)\n"
                "• Never open attachments from unknown senders\n"
                "• Maintain offline backups (3-2-1 rule: 3 copies, 2 media types, 1 offsite)\n"
                "• If infected: disconnect from network immediately, do NOT pay ransom\n\n"
                "Need help analyzing a suspicious file? Use our **File Scanner**."
            )
        elif any(w in msg_lower for w in ["hacked", "breach", "compromised", "stolen"]):
            return (
                "**If You've Been Hacked — Act Now:**\n\n"
                "1. **Change all passwords immediately** — start with email and banking\n"
                "2. **Enable 2FA** on all critical accounts\n"
                "3. **Check for unauthorized access** — review login history\n"
                "4. **Notify your bank** if financial accounts are involved\n"
                "5. **Run a malware scan** on all your devices\n"
                "6. **Check HaveIBeenPwned.com** to see what data was exposed\n"
                "7. **Report to authorities** if significant damage occurred\n\n"
                "Stay calm — act quickly and methodically."
            )
        return (
            "I'm your AI Security Coach! I can help with:\n\n"
            "• **Threat protection** — phishing, malware, social engineering\n"
            "• **Career guidance** — certifications, skill paths, job roles\n"
            "• **Security best practices** — passwords, 2FA, safe browsing\n"
            "• **Incident response** — what to do if you've been compromised\n\n"
            "What security topic would you like to explore today?"
        )
