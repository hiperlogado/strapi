#!/bin/bash

# --- Configuração ---
API_TOKEN="fad39dd696503fd26b38b7299736df0856d67dfda81c5eaa7281d9fbfb597b28f1f683f61d55da88cfa7f0e99e5edb93f0ae681f62a820658430ed68cabcb70fb81b6ebab9a58ecd3ffb2e3d2fa89e3b89e88ab98061d0a0fc3500d13408ad05f0980e4e594202945d3821287e066678df2d9fa04b5dcadc1c13dc73185ec826"
STRAPI_URL="http://localhost:1337/api/categories"

# --- Lista de Categorias a Criar ---
# Adicione ou remova os nomes das categorias conforme necessário
CATEGORIES=(
  "Próximos Eventos"
  "Base Filosófica"
  "Especiais"
  "I Seminário Rede Filosófica"
  "Destaque"
  "Parcerias"
  "Chamadas"
  "Blog"
  "PIBID-Filosofia em Ação"
  "Contato"
  "Sobre"
  "Eventos"
  "GT Filosofia e Gênero da ANPOF"
)

# --- Loop para enviar cada categoria para a API ---
for category_name in "${CATEGORIES[@]}"; do
  echo "A criar a categoria: $category_name"
  
  # Monta o corpo do pedido JSON
  JSON_PAYLOAD=$(printf '{"data":{"name":"%s"}}' "$category_name")

  # Envia o pedido POST com curl
  curl -X POST "$STRAPI_URL" \
    -H "Authorization: Bearer $API_TOKEN" \
    -H "Content-Type: application/json" \
    -d "$JSON_PAYLOAD"
  
  # Adiciona uma nova linha para uma saída mais limpa
  echo -e "\n---"
done

echo "Criação de categorias concluída."