import { DynamoDBClient, GetItemCommand, PutItemCommand } from "@aws-sdk/client-dynamodb";
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from "aws-lambda";

const client = new DynamoDBClient({});
const TABLE_NAME = process.env.TABLE_NAME!;
const API_KEY = process.env.API_KEY!;
const ITEM_ID = "singleton";

type Response = APIGatewayProxyResultV2;

function json(statusCode: number, body: object): Response {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function isAuthorized(event: APIGatewayProxyEventV2): boolean {
  const key = event.headers?.["x-api-key"];
  return key === API_KEY;
}

export const handler = async (event: APIGatewayProxyEventV2): Promise<Response> => {
  const method = event.requestContext.http.method;
  const path = event.requestContext.http.path;

  // Public: redirect
  if (method === "GET" && path === "/r") {
    const result = await client.send(
      new GetItemCommand({
        TableName: TABLE_NAME,
        Key: { id: { S: ITEM_ID } },
      })
    );

    const url = result.Item?.url?.S;
    if (!url) {
      return { statusCode: 404, body: "URL de destino ainda não configurada." };
    }

    return {
      statusCode: 302,
      headers: { Location: url },
      body: "",
    };
  }

  // Protected admin endpoints
  if (!isAuthorized(event)) {
    return json(401, { error: "Não autorizado" });
  }

  if (method === "GET" && path === "/api/url") {
    const result = await client.send(
      new GetItemCommand({
        TableName: TABLE_NAME,
        Key: { id: { S: ITEM_ID } },
      })
    );

    const url = result.Item?.url?.S ?? null;
    return json(200, { url });
  }

  if (method === "PUT" && path === "/api/url") {
    const body = JSON.parse(event.body ?? "{}");
    const url: string = body.url;

    if (!url || typeof url !== "string") {
      return json(400, { error: "O campo 'url' é obrigatório" });
    }

    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return json(400, { error: "Apenas URLs http:// e https:// são permitidas" });
      }
    } catch {
      return json(400, { error: "URL inválida" });
    }

    await client.send(
      new PutItemCommand({
        TableName: TABLE_NAME,
        Item: { id: { S: ITEM_ID }, url: { S: url } },
      })
    );

    return json(200, { url });
  }

  return json(404, { error: "Rota não encontrada" });
};
