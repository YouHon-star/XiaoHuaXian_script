/**
 * HTTP请求工具类
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');

class HttpClient {
    constructor(cookie = '') {
        this.cookie = cookie;
        this.defaultHeaders = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'application/json, text/javascript, */*; q=0.01',
            'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
            'Referer': 'http://hua.61.com/',
            'X-Requested-With': 'XMLHttpRequest',
        };
    }

    setCookie(cookie) {
        this.cookie = cookie;
    }

    getCookie() {
        return this.cookie;
    }

    async request(url, options = {}) {
        const urlObj = new URL(url);
        const isHttps = urlObj.protocol === 'https:';
        const client = isHttps ? https : http;

        const headers = {
            ...this.defaultHeaders,
            ...options.headers,
        };

        if (this.cookie) {
            headers.Cookie = this.cookie;
        }

        return new Promise((resolve, reject) => {
            const req = client.request(url, {
                method: options.method || 'GET',
                headers: headers,
                timeout: 30000,
            }, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    // 更新Cookie
                    const setCookie = res.headers['set-cookie'];
                    if (setCookie) {
                        this.updateCookie(setCookie);
                    }

                    try {
                        const result = JSON.parse(data);
                        resolve(result);
                    } catch (e) {
                        resolve(data);
                    }
                });
            });

            req.on('error', reject);
            req.on('timeout', () => reject(new Error('Request timeout')));

            if (options.body) {
                req.write(options.body);
            }
            req.end();
        });
    }

    async get(url, params = {}) {
        const urlObj = new URL(url);
        Object.keys(params).forEach(key => {
            urlObj.searchParams.append(key, params[key]);
        });
        return this.request(urlObj.toString(), { method: 'GET' });
    }

    async post(url, data = {}) {
        const body = typeof data === 'string' ? data : JSON.stringify(data);
        
        return this.request(url, {
            method: 'POST',
            body: body,
            headers: {
                'Content-Type': 'application/json',
            }
        });
    }

    updateCookie(setCookieLines) {
        const cookies = setCookieLines.map(line => line.split(';')[0]);
        const cookieStr = cookies.join('; ');
        
        if (this.cookie) {
            // 合并Cookie
            const existingCookies = this.cookie.split('; ').map(c => c.split('=')[0]);
            const newCookies = cookieStr.split('; ').filter(c => {
                const name = c.split('=')[0];
                return !existingCookies.includes(name);
            });
            
            if (newCookies.length > 0) {
                this.cookie = [...existingCookies, ...newCookies].join('; ');
            }
        } else {
            this.cookie = cookieStr;
        }
    }
}

module.exports = HttpClient;
