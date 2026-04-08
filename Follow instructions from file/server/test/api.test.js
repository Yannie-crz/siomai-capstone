const request = require('supertest');
const assert = require('assert');
const appPath = require('path');

describe('Server API', function() {
  let server;
  before(function(done) {
    // start server
    server = require(appPath.join(__dirname, '..', 'index.js'));
    // give server time to start
    setTimeout(done, 500);
  });

  after(function(done) {
    // attempt to close server socket if available
    try { server.close(); } catch (e) {}
    done();
  });

  it('returns demo credentials', function(done) {
    request('http://localhost:4000')
      .get('/api/demo-credentials')
      .expect(200)
      .end(function(err, res) {
        if (err) return done(err);
        assert(Array.isArray(res.body));
        done();
      });
  });

  it('allows login with seeded demo user', function(done) {
    request('http://localhost:4000')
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
