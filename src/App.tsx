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
      </Route>
    </Routes>
  )
}