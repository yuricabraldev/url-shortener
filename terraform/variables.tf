variable "aws_region" {
  description = "AWS region onde os recursos serão criados"
  type        = string
  default     = "us-east-1"
}

variable "prefix" {
  description = "Prefixo para o nome dos recursos"
  type        = string
  default     = "url-shortener"
}
