const clients = new Set();

exports.stream = (_, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  res.flushHeaders();
  res.write('event: content\ndata: {}\n\n');
  clients.add(res);

  const heartbeat = setInterval(() => res.write(': keep-alive\n\n'), 25000);
  heartbeat.unref();
  const close = () => {
    clearInterval(heartbeat);
    clients.delete(res);
  };
  res.on('close', close);
  res.on('error', close);
};

exports.publish = event => {
  const message = `event: ${event}\ndata: {}\n\n`;
  for (const client of clients) {
    if (client.destroyed || client.writableEnded) {
      clients.delete(client);
    } else {
      client.write(message);
    }
  }
};
