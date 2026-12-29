// 운영자의 카카오 연결 정보(리프레시 토큰)를 받아 project/.env.local에 저장한다.
// 값은 화면에 보여주지 않는다. 받은 지 40일째에 한 번 더 실행해 새 값으로 바꾼다.
const crypto = require('crypto'), fs = require('fs'), http = require('http'), path = require('path')
const { spawn } = require('child_process')

const ENV_FILE = path.join(__dirname, '../project/.env.local')
const PORT = 3939
const REDIRECT_URI = `http://localhost:${PORT}/callback`

const readEnv = () => (fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, 'utf8').replace(/^\uFEFF/, '') : '')
const getEnv = (name) => readEnv().match(new RegExp(`^${name}[ \\t]*=[ \\t]*"?([^"\\r\\n]*?)"?[ \\t]*$`, 'm'))?.[1] || ''
function setEnv(name, value) {
  const line = `${name}=${value}`
  const text = readEnv()
  const pattern = new RegExp(`^${name}[ \\t]*=.*$`, 'm')
  const next = pattern.test(text) ? text.replace(pattern, () => line) : `${text}${text && !text.endsWith('\n') ? '\n' : ''}${line}\n`
  fs.writeFileSync(ENV_FILE, next)
}

const clientId = getEnv('KAKAO_REST_API_KEY')
const clientSecret = getEnv('KAKAO_CLIENT_SECRET')
if (!clientId || !clientSecret) {
  console.error('project/.env.local에 KAKAO_REST_API_KEY와 KAKAO_CLIENT_SECRET을 먼저 넣어 주세요.')
  process.exit(1)
}

const state = crypto.randomBytes(16).toString('hex')
const authorizeUrl = `https://kauth.kakao.com/oauth/authorize?${new URLSearchParams({
  response_type: 'code',
  client_id: clientId,
  redirect_uri: REDIRECT_URI,
  scope: 'talk_message',
  state,
})}`

async function exchange(code) {
  const res = await fetch('https://kauth.kakao.com/oauth/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: REDIRECT_URI,
      code,
    }),
    signal: AbortSignal.timeout(15_000),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(`카카오가 거절했어요: ${body.error_code ?? ''} ${body.error_description ?? body.error ?? res.status}`)
  if (!body.scope?.split(' ').includes('talk_message')) {
    throw new Error('"카카오톡 메시지 전송"에 동의하지 않았어요. 동의항목을 켠 뒤 다시 실행해 주세요.')
  }
  setEnv('KAKAO_REFRESH_TOKEN', body.refresh_token)
  if (!getEnv('KAKAO_TEST_PASSWORD')) setEnv('KAKAO_TEST_PASSWORD', crypto.randomBytes(6).toString('hex'))
  return Math.floor(body.refresh_token_expires_in / 86400)
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT_URI)
  if (url.pathname !== '/callback') {
    res.writeHead(404).end()
    return
  }
  let message
  let ok = false
  try {
    if (url.searchParams.get('state') !== state) throw new Error('이 창에서 시작한 로그인이 아니에요. 다시 실행해 주세요.')
    if (url.searchParams.has('error')) throw new Error(`로그인이 끝나지 않았어요: ${url.searchParams.get('error_description')}`)
    const days = await exchange(url.searchParams.get('code'))
    message = `연결 정보를 project/.env.local에 저장했어요. ${days}일 동안 쓸 수 있어요. 이 창을 닫아도 돼요.`
    ok = true
  } catch (err) {
    message = err.message
  }
  console.log(message)
  res.writeHead(ok ? 200 : 400, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }).end(message)
  server.close()
  process.exitCode = ok ? 0 : 1
})
server.on('error', (err) => {
  console.error(`로그인을 준비하지 못했어요: ${err.message}`)
  process.exitCode = 1
})
server.listen(PORT, 'localhost', () => {
  console.log(`브라우저에서 카카오 로그인을 끝내 주세요. 열리지 않으면 이 주소를 여세요.\n${authorizeUrl}\n`)
  if (process.platform === 'win32' && !process.env.NO_BROWSER) {
    spawn('rundll32', ['url.dll,FileProtocolHandler', authorizeUrl], { stdio: 'ignore' }).on('error', () => {})
  }
})
