self.addEventListener('push',event=>{
 let data={};
 try{data=event.data?.json()||{}}catch(error){if(!(error instanceof SyntaxError))throw error}
 event.waitUntil(self.registration.showNotification(data.title||'Wolfsrudel',{
  body:data.body||'Ein neuer Knobelabend wurde eingetragen.',
  icon:new URL('icon-192.png',self.registration.scope).href,
  badge:new URL('icon-192.png',self.registration.scope).href,
  data:{url:data.url||new URL('#abende',self.registration.scope).href}
 }));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const target=new URL(event.notification.data?.url||'#abende',self.registration.scope).href;
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{
  const existing=clients.find(client=>new URL(client.url).origin===new URL(target).origin);
  if(existing){existing.navigate(target);return existing.focus()}
  return self.clients.openWindow(target);
 }));
});
