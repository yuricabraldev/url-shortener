.PHONY: build plan deploy destroy clean

build:
	@echo "==> Compilando Lambda..."
	cd backend && npm install && npm run build
	@echo "==> Build concluído."

plan: build
	@echo "==> Planejando infraestrutura..."
	cd terraform && terraform init -upgrade && terraform plan

deploy: build
	@echo "==> Provisionando infraestrutura..."
	cd terraform && terraform init -upgrade && terraform apply
	@echo ""
	@echo "==> Deploy concluído! Informações:"
	@echo "    URL encurtada : $$(cd terraform && terraform output -raw short_url)"
	@echo "    Painel admin  : $$(cd terraform && terraform output -raw admin_panel_url)"
	@echo "    API Key       : $$(cd terraform && terraform output -raw api_key)"

destroy:
	@echo "==> Removendo infraestrutura..."
	cd terraform && terraform destroy

clean:
	rm -rf backend/node_modules backend/dist
