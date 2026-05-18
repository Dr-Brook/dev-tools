import { Routes, Route } from 'react-router'
import AppLayout from './components/layout/AppLayout'
import Home from './pages/Home'
import JsonFormatter from './components/tools/JsonFormatter'
import RegexTester from './components/tools/RegexTester'
import JwtDecoder from './components/tools/JwtDecoder'
import Base64Coder from './components/tools/Base64Coder'
import UrlCoder from './components/tools/UrlCoder'
import HashGenerator from './components/tools/HashGenerator'
import UuidGenerator from './components/tools/UuidGenerator'
import ColorConverter from './components/tools/ColorConverter'
import TimestampConverter from './components/tools/TimestampConverter'
import DiffChecker from './components/tools/DiffChecker'
import TokenGenerator from './components/tools/TokenGenerator'
import BcryptTool from './components/tools/BcryptTool'
import EncryptTool from './components/tools/EncryptTool'
import HmacGenerator from './components/tools/HmacGenerator'
import PasswordAnalyzer from './components/tools/PasswordAnalyzer'
import OtpGenerator from './components/tools/OtpGenerator'
// Phase 2A
import YamlJsonConverter from './components/tools/YamlJsonConverter'
import YamlTomlConverter from './components/tools/YamlTomlConverter'
import JsonTomlConverter from './components/tools/JsonTomlConverter'
import JsonMinify from './components/tools/JsonMinify'
import JsonCsv from './components/tools/JsonCsv'
import JsonDiff from './components/tools/JsonDiff'
import XmlJsonConverter from './components/tools/XmlJsonConverter'
// Phase 2B
import CaseConverter from './components/tools/CaseConverter'
import HtmlEntities from './components/tools/HtmlEntities'
import BaseConverter from './components/tools/BaseConverter'
import RomanNumeral from './components/tools/RomanNumeral'
import TextBinary from './components/tools/TextBinary'
import TextUnicode from './components/tools/TextUnicode'
import NatoAlphabet from './components/tools/NatoAlphabet'
import Slugify from './components/tools/Slugify'
import Obfuscator from './components/tools/Obfuscator'
import TextStats from './components/tools/TextStats'
import ListConverter from './components/tools/ListConverter'
// Phase 2C
import XmlFormatter from './components/tools/XmlFormatter'
import MarkdownHtml from './components/tools/MarkdownHtml'
import SqlFormatterTool from './components/tools/SqlFormatterTool'
// Phase 3A
import UrlParser from './components/tools/UrlParser'
import BasicAuthGenerator from './components/tools/BasicAuthGenerator'
import OgMeta from './components/tools/OgMeta'
import HttpStatus from './components/tools/HttpStatus'
import Ipv4Subnet from './components/tools/Ipv4Subnet'
import Ipv4Converter from './components/tools/Ipv4Converter'
import Ipv4Range from './components/tools/Ipv4Range'
import Ipv6Ula from './components/tools/Ipv6Ula'
import MacLookup from './components/tools/MacLookup'
import MacGenerator from './components/tools/MacGenerator'
import CorsBuilder from './components/tools/CorsBuilder'
import CspAnalyzer from './components/tools/CspAnalyzer'
// Phase 3B
import QrCode from './components/tools/QrCode'
import WifiQr from './components/tools/WifiQr'
import SvgPlaceholder from './components/tools/SvgPlaceholder'
import AsciiArt from './components/tools/AsciiArt'
import EmojiPicker from './components/tools/EmojiPicker'
import ColorFromImage from './components/tools/ColorFromImage'
// Phase 3C
import RsaKeygen from './components/tools/RsaKeygen'
import Bip39 from './components/tools/Bip39'
import SriHash from './components/tools/SriHash'
import HashIdentifier from './components/tools/HashIdentifier'
// Phase 4A - DevOps/System Tools
import CrontabGenerator from './components/tools/CrontabGenerator'
import ChmodCalculator from './components/tools/ChmodCalculator'
import DockerToCompose from './components/tools/DockerToCompose'
import GitCheatsheet from './components/tools/GitCheatsheet'
import RegexCheatsheet from './components/tools/RegexCheatsheet'
import RandomPort from './components/tools/RandomPort'
import KeycodeInfo from './components/tools/KeycodeInfo'
import DeviceInfo from './components/tools/DeviceInfo'
// Phase 4B - Calculators/Misc Tools
import MathEvaluator from './components/tools/MathEvaluator'
import PercentageCalculator from './components/tools/PercentageCalculator'
import TemperatureConverter from './components/tools/TemperatureConverter'
import EtaCalculator from './components/tools/EtaCalculator'
import Chronometer from './components/tools/Chronometer'
import BenchmarkBuilder from './components/tools/BenchmarkBuilder'
import LoremIpsum from './components/tools/LoremIpsum'
import PhoneParser from './components/tools/PhoneParser'
import IbanValidator from './components/tools/IbanValidator'
import EmailNormalizer from './components/tools/EmailNormalizer'
import NumeronymGenerator from './components/tools/NumeronymGenerator'
import UnicodeNormalize from './components/tools/UnicodeNormalize'
// Phase 4C - Extra Competitive Edge Tools
import PunycodeConverter from './components/tools/PunycodeConverter'
import EmailHeaders from './components/tools/EmailHeaders'
import JwtBuilder from './components/tools/JwtBuilder'
import RegexGenerator from './components/tools/RegexGenerator'
import Base64File from './components/tools/Base64File'
import GraphQLFormatter from './components/tools/GraphQLFormatter'
import DnsLookup from './components/tools/DnsLookup'
import PasswordGenerator from './components/tools/PasswordGenerator'
// Phase 5A
import UserAgentParser from './components/tools/UserAgentParser'
import MimeTypes from './components/tools/MimeTypes'
import SafelinkDecoder from './components/tools/SafelinkDecoder'
import CameraRecorder from './components/tools/CameraRecorder'
import HtmlEditor from './components/tools/HtmlEditor'
import CyberchefOps from './components/tools/CyberchefOps'
import EmailAuthChecker from './components/tools/EmailAuthChecker'
import UnicodeSearch from './components/tools/UnicodeSearch'
import HexViewer from './components/tools/HexViewer'
import CssUnits from './components/tools/CssUnits'
// Phase 5B
import ProtobufDecoder from './components/tools/ProtobufDecoder'
import CertDecoder from './components/tools/CertDecoder'
import YamlFormatter from './components/tools/YamlFormatter'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path="json" element={<JsonFormatter />} />
        <Route path="regex" element={<RegexTester />} />
        <Route path="jwt" element={<JwtDecoder />} />
        <Route path="base64" element={<Base64Coder />} />
        <Route path="url" element={<UrlCoder />} />
        <Route path="hash" element={<HashGenerator />} />
        <Route path="uuid" element={<UuidGenerator />} />
        <Route path="color" element={<ColorConverter />} />
        <Route path="timestamp" element={<TimestampConverter />} />
        <Route path="diff" element={<DiffChecker />} />
        <Route path="token" element={<TokenGenerator />} />
        <Route path="bcrypt" element={<BcryptTool />} />
        <Route path="encrypt" element={<EncryptTool />} />
        <Route path="hmac" element={<HmacGenerator />} />
        <Route path="password" element={<PasswordAnalyzer />} />
        <Route path="otp" element={<OtpGenerator />} />
        {/* Phase 2A - Data Format Conversion */}
        <Route path="yaml-json" element={<YamlJsonConverter />} />
        <Route path="yaml-toml" element={<YamlTomlConverter />} />
        <Route path="json-toml" element={<JsonTomlConverter />} />
        <Route path="json-minify" element={<JsonMinify />} />
        <Route path="json-csv" element={<JsonCsv />} />
        <Route path="json-diff" element={<JsonDiff />} />
        <Route path="xml-json" element={<XmlJsonConverter />} />
        {/* Phase 2B - Text/String Utilities */}
        <Route path="case-converter" element={<CaseConverter />} />
        <Route path="html-entities" element={<HtmlEntities />} />
        <Route path="base-converter" element={<BaseConverter />} />
        <Route path="roman-numeral" element={<RomanNumeral />} />
        <Route path="text-binary" element={<TextBinary />} />
        <Route path="text-unicode" element={<TextUnicode />} />
        <Route path="nato" element={<NatoAlphabet />} />
        <Route path="slugify" element={<Slugify />} />
        <Route path="obfuscator" element={<Obfuscator />} />
        <Route path="text-stats" element={<TextStats />} />
        <Route path="list-converter" element={<ListConverter />} />
        {/* Phase 2C - Format Tools */}
        <Route path="xml-formatter" element={<XmlFormatter />} />
        <Route path="markdown-html" element={<MarkdownHtml />} />
        <Route path="sql-formatter" element={<SqlFormatterTool />} />
        {/* Phase 3A - Network/Web Tools */}
        <Route path="url-parser" element={<UrlParser />} />
        <Route path="basic-auth" element={<BasicAuthGenerator />} />
        <Route path="og-meta" element={<OgMeta />} />
        <Route path="http-status" element={<HttpStatus />} />
        <Route path="ipv4-subnet" element={<Ipv4Subnet />} />
        <Route path="ipv4-converter" element={<Ipv4Converter />} />
        <Route path="ipv4-range" element={<Ipv4Range />} />
        <Route path="ipv6-ula" element={<Ipv6Ula />} />
        <Route path="mac-lookup" element={<MacLookup />} />
        <Route path="mac-generator" element={<MacGenerator />} />
        <Route path="cors-builder" element={<CorsBuilder />} />
        <Route path="csp-analyzer" element={<CspAnalyzer />} />
        {/* Phase 3B - Visual/QR/Media Tools */}
        <Route path="qr-code" element={<QrCode />} />
        <Route path="wifi-qr" element={<WifiQr />} />
        <Route path="svg-placeholder" element={<SvgPlaceholder />} />
        <Route path="ascii-art" element={<AsciiArt />} />
        <Route path="emoji-picker" element={<EmojiPicker />} />
        <Route path="color-from-image" element={<ColorFromImage />} />
        {/* Phase 3C - Crypto/Security Advanced */}
        <Route path="rsa-keygen" element={<RsaKeygen />} />
        <Route path="bip39" element={<Bip39 />} />
        <Route path="sri-hash" element={<SriHash />} />
        <Route path="hash-identifier" element={<HashIdentifier />} />
        {/* Phase 4A - DevOps/System Tools */}
        <Route path="crontab" element={<CrontabGenerator />} />
        <Route path="chmod" element={<ChmodCalculator />} />
        <Route path="docker-to-compose" element={<DockerToCompose />} />
        <Route path="git-cheatsheet" element={<GitCheatsheet />} />
        <Route path="regex-cheatsheet" element={<RegexCheatsheet />} />
        <Route path="random-port" element={<RandomPort />} />
        <Route path="keycode" element={<KeycodeInfo />} />
        <Route path="device-info" element={<DeviceInfo />} />
        {/* Phase 4B - Calculators/Misc Tools */}
        <Route path="math-evaluator" element={<MathEvaluator />} />
        <Route path="percentage" element={<PercentageCalculator />} />
        <Route path="temperature" element={<TemperatureConverter />} />
        <Route path="eta-calculator" element={<EtaCalculator />} />
        <Route path="chronometer" element={<Chronometer />} />
        <Route path="benchmark" element={<BenchmarkBuilder />} />
        <Route path="lorem-ipsum" element={<LoremIpsum />} />
        <Route path="phone-parser" element={<PhoneParser />} />
        <Route path="iban-validator" element={<IbanValidator />} />
        <Route path="email-normalizer" element={<EmailNormalizer />} />
        <Route path="numeronym" element={<NumeronymGenerator />} />
        <Route path="unicode-normalize" element={<UnicodeNormalize />} />
        {/* Phase 4C - Extra Competitive Edge Tools */}
        <Route path="punycode" element={<PunycodeConverter />} />
        <Route path="email-headers" element={<EmailHeaders />} />
        <Route path="jwt-builder" element={<JwtBuilder />} />
        <Route path="regex-generator" element={<RegexGenerator />} />
        <Route path="base64-file" element={<Base64File />} />
        <Route path="graphql-formatter" element={<GraphQLFormatter />} />
        <Route path="dns-lookup" element={<DnsLookup />} />
        <Route path="password-generator" element={<PasswordGenerator />} />
        {/* Phase 5A - Remaining Tools */}
        <Route path="user-agent-parser" element={<UserAgentParser />} />
        <Route path="mime-types" element={<MimeTypes />} />
        <Route path="safelink-decoder" element={<SafelinkDecoder />} />
        <Route path="camera" element={<CameraRecorder />} />
        <Route path="html-editor" element={<HtmlEditor />} />
        <Route path="cyberchef-ops" element={<CyberchefOps />} />
        <Route path="email-auth-checker" element={<EmailAuthChecker />} />
        <Route path="unicode-search" element={<UnicodeSearch />} />
        <Route path="hex-viewer" element={<HexViewer />} />
        <Route path="css-units" element={<CssUnits />} />
        {/* Phase 5B - Extra Tools */}
        <Route path="protobuf-decoder" element={<ProtobufDecoder />} />
        <Route path="cert-decoder" element={<CertDecoder />} />
        <Route path="yaml-formatter" element={<YamlFormatter />} />
      </Route>
    </Routes>
  )
}