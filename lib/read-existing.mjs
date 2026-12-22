// Normal read requests do not run schema migrations. Bootstrap only a missing schema.
export async function readExisting(read,initialize){
 try{return await read();}catch(error){
  if(!['42P01','42703'].includes(error?.code))throw error;
  await initialize();return read();
 }
}
