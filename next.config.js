module.exports = {
  serverExternalPackages: ['pg', '@electric-sql/pglite'],
  async rewrites() {
    return [{ source: '/', destination: '/home.html' }]
  }
}
