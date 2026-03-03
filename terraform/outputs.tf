output "short_url" {
  description = "URL encurtada — compartilhe este link"
  value       = "${aws_apigatewayv2_api.api.api_endpoint}/r"
}

output "admin_panel_url" {
  description = "URL do painel de administração (hospedado no S3)"
  value       = "http://${aws_s3_bucket_website_configuration.frontend.website_endpoint}"
}

output "api_gateway_url" {
  description = "URL base do API Gateway — use no painel admin"
  value       = aws_apigatewayv2_api.api.api_endpoint
}

output "api_key" {
  description = "API Key para o painel admin — mantenha em segredo"
  value       = random_password.api_key.result
  sensitive   = true
}
