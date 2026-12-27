## MODIFIED Requirements

### Requirement: Ajustes da organização
Ajustes SHALL permitir editar nome na vitrine, responsável, cidade, WhatsApp, sobre, compartilhamento padrão para novos cadastros e canais de notificação. E-mail SHALL ligar e desligar os avisos por e-mail. WhatsApp SHALL ser só guardado, com o aviso de que ainda não envia nada.

#### Scenario: Mudar o padrão não altera os atuais
- **WHEN** a organização muda o compartilhamento padrão para Privado
- **THEN** os animais já cadastrados mantêm o compartilhamento que tinham, e o próximo cadastro vem com Privado
