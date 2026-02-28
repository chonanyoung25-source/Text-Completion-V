const http = require('http');
const fs = require('fs');
const path = require('path');

const port = 3000;

const server = http.createServer((req, res) => {
    // 요청 로그 출력 (문제가 생겼을 때 확인용)
    console.log(`${new Date().toLocaleTimeString()} - ${req.method} ${req.url}`);

    let urlPath = req.url.split('?')[0];
    let filePath = path.join(__dirname, urlPath === '/' ? 'index.html' : urlPath);

    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeTypes = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
    };

    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                // 파일이 없는 경우 (주로 favicon.ico 등) 서버를 죽이지 않고 404 응답만 보냄
                res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('파일을 찾을 수 없습니다.');
            } else {
                res.writeHead(500);
                res.end(`서버 내부 오류: ${error.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

// 에러 핸들러 추가: 서버가 갑자기 죽는 것을 방지
server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`포트 ${port}가 이미 사용 중입니다. 기존 터미널을 확인해 주세요.`);
    } else {
        console.error('서버 에러 발생:', err);
    }
});

server.listen(port, () => {
    console.log(`-----------------------------------------`);
    console.log(`[안정 모드] 서버가 가동 중입니다.`);
    console.log(`주소: http://localhost:${port}/`);
    console.log(`-----------------------------------------`);
});
