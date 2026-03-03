resource "aws_dynamodb_table" "urls" {
  name         = "${var.prefix}-${random_id.suffix.hex}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "id"

  attribute {
    name = "id"
    type = "S"
  }

  tags = {
    Project = var.prefix
  }
}
