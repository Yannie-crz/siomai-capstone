const request = require('supertest');
const assert = require('assert');
const appPath = require('path');

describe('Server API', function() {
  this.timeout(15000);
  const BASE_URL = 'http://localhost:4000';
  let server;
  let adminToken;

  before(function(done) {
    try {
      server = require(appPath.join(__dirname, '..', 'index.js'));
    } catch (e) {
      if (e.code !== 'EADDRINUSE') return done(e);
    }
    setTimeout(async () => {
      try {
        const res = await request(BASE_URL)
          .post('/api/login')
          .send({ email: 'alexander@bcdsiomai.com', password: 'admin123' })
          .expect(200);
        adminToken = res.body.token;
        done();
      } catch (err) {
        done(err);
      }
    }, 500);
  });

  after(function(done) {
    // attempt to close server socket if locally started
    try {
      if (server && server.listening && typeof server.close === 'function') {
        server.close(done);
        return;
      }
    } catch (e) {}
    done();
  });

  it('returns demo credentials', function(done) {
    request(BASE_URL)
      .get('/api/demo-credentials')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200)
      .end(function(err, res) {
        if (err) return done(err);
        assert(Array.isArray(res.body));
        done();
      });
  });

  it('allows login with seeded demo user', function(done) {
    request(BASE_URL)
      .post('/api/login')
      .send({ email: 'alexander@bcdsiomai.com', password: 'admin123' })
      .expect(200)
      .end(function(err, res) {
        if (err) return done(err);
        assert(res.body.token, 'token expected');
        assert(res.body.user && res.body.user.email === 'alexander@bcdsiomai.com');
        done();
      });
  });
});
