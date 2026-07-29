export type Client = {
  id: string;
  name: string;
};

// Fixed roster for now — add a client by adding a row here.
export const CLIENTS: Client[] = [
  { id: "demo-client-a", name: "Demo Client A" },
  { id: "demo-client-b", name: "Demo Client B" },
];

export function getClient(id: string): Client | undefined {
  return CLIENTS.find((c) => c.id === id);
}
