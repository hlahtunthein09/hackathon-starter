/**
 * @param {{ rpc: (name: string) => PromiseLike<{data: unknown, error: unknown}> }} client
 * @param {() => Promise<void>} provision
 */
export async function withProvisioningSchema(client, provision) {
  let ready;
  try { ready = await client.rpc('campusfix_responsibilities_ready'); }
  catch { throw new Error('Provisioning stopped: registration schema could not be verified. No provisioning started.'); }
  if (ready.error || ready.data !== true) {
    throw new Error('Provisioning stopped: required registration schema is unavailable. Apply the authorized migrations before provisioning.');
  }
  await provision();
}
