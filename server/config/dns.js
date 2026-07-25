import { Resolver } from 'dns';

const resolver = new Resolver();
resolver.setServers(['8.8.8.8', '8.8.4.4']);

const resolveSrvRecord = (hostname) => {
  return new Promise((resolve, reject) => {
    resolver.resolveSrv(`_mongodb._tcp.${hostname}`, (err, addresses) => {
      if (err) reject(err);
      else resolve(addresses);
    });
  });
};

const getAuthPart = (uri) => {
  const atIndex = uri.lastIndexOf('@');
  if (atIndex === -1) return '';
  return uri.substring(uri.indexOf('://') + 3, atIndex);
};

export const resolveSrvToDirectUri = async (uri) => {
  const url = new URL(uri);
  const auth = getAuthPart(uri);
  const dbName = url.pathname.replace('/', '') || 'merkato';

  const records = await resolveSrvRecord(url.hostname);

  const seeds = records
    .sort((a, b) => a.priority - b.priority)
    .map((r) => `${r.name}:${r.port}`)
    .join(',');

  return `mongodb://${auth}@${seeds}/${dbName}?retryWrites=true&w=majority&tls=true&authSource=admin`;
};
