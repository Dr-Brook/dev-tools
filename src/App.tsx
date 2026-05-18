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
      </Route>
    </Routes>
  )
}