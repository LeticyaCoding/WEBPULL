export function renderTemplate(content: string, name: string) {
  return content.replaceAll("{{nome}}", name.trim());
}
