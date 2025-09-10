import { useState } from "react";

type FormData = {
  nome: string;
  email: string;
  senha: string;
  confirmarSenha: string;
  cpf: string;
  telefone: string;
  cep: string;
  endereco: string;
};

type Errors = Partial<Record<keyof FormData | "senha", string>>;

export default function App() {
  const [formData, setFormData] = useState<FormData>({
    nome: "",
    email: "",
    senha: "",
    confirmarSenha: "",
    cpf: "",
    telefone: "",
    cep: "",
    endereco: "",
  });

  const [errors, setErrors] = useState<Errors>({});
  const [showSenha, setShowSenha] = useState(false);
  const [showConfirmarSenha, setShowConfirmarSenha] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  function formatarCPF(value: string) {
    // Remove tudo que não é dígito
    value = value.replace(/\D/g, "");
    // Aplica máscara 999.999.999-99
    value = value.replace(/(\d{3})(\d)/, "$1.$2");
    value = value.replace(/(\d{3})(\d)/, "$1.$2");
    value = value.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    return value;
  }

  function validarCPF(cpf: string) {
    cpf = cpf.replace(/\D/g, "");
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

    function calcDigito(pos: number) {
      let soma = 0;
      for (let i = 0; i < pos - 1; i++) {
        soma += parseInt(cpf.charAt(i)) * (pos - i);
      }
      let digito = 11 - (soma % 11);
      if (digito >= 10) digito = 0;
      return digito;
    }

    const digito1 = calcDigito(10);
    const digito2 = calcDigito(11);

    return digito1 === parseInt(cpf.charAt(9)) && digito2 === parseInt(cpf.charAt(10));
  }

  function formatarTelefone(value: string) {
    value = value.replace(/\D/g, "");
    value = value.replace(/^(\d{2})(\d)/g, "($1) $2");
    value = value.replace(/(\d{5})(\d{1,4})$/, "$1-$2");
    return value;
  }

  function formatarCEP(value: string) {
    value = value.replace(/\D/g, "");
    value = value.replace(/^(\d{2})(\d)/, "$1.$2");
    value = value.replace(/(\d{3})(\d{1,3})$/, "$1-$2");
    return value;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    // Formatar os campos que precisam
    let formattedValue = value;
    if (name === "cpf") formattedValue = formatarCPF(value);
    if (name === "telefone") formattedValue = formatarTelefone(value);
    if (name === "cep") formattedValue = formatarCEP(value);

    const newFormData = {
      ...formData,
      [name]: formattedValue,
    };

    setFormData(newFormData);

    // Validação
    const newErrors = { ...errors };

    // Validação email simples
    if (name === "email") {
      if (formattedValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formattedValue)) {
        newErrors.email = "E-mail inválido.";
      } else {
        delete newErrors.email;
      }
    }

    // Validação CPF
    if (name === "cpf") {
      if (formattedValue.length === 14) {
        if (!validarCPF(formattedValue)) {
          newErrors.cpf = "CPF inválido.";
        } else {
          delete newErrors.cpf;
        }
      } else {
        newErrors.cpf = "CPF incompleto.";
      }
    }

    // Validação telefone
    if (name === "telefone") {
      if (formattedValue.length === 15) {
        delete newErrors.telefone;
      } else {
        newErrors.telefone = "Telefone incompleto.";
      }
    }

    // Validação CEP
    if (name === "cep") {
      if (formattedValue.length === 10) {
        delete newErrors.cep;
      } else {
        newErrors.cep = "CEP incompleto.";
      }
    }

    // Validação senha e confirmar senha
    if (name === "senha" || name === "confirmarSenha") {
      if (newFormData.senha.length < 8 || newFormData.confirmarSenha.length < 8) {
        newErrors.senha = "A senha deve ter pelo menos 8 caracteres.";
      } else if (newFormData.senha !== newFormData.confirmarSenha) {
        newErrors.senha = "As senhas não coincidem.";
      } else {
        delete newErrors.senha;
      }
    }

    setErrors(newErrors);
    setSubmitSuccess(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Checa erros antes de enviar
    if (Object.keys(errors).length > 0) {
      setSubmitSuccess(null);
      return;
    }

    // Checa campos obrigatórios
    for (const key in formData) {
      if (formData[key as keyof FormData].trim() === "") {
        setErrors({ ...errors, [key]: "Campo obrigatório." });
        setSubmitSuccess(null);
        return;
      }
    }

    // Se chegou aqui, está tudo certo
    console.log("Dados enviados:", formData);
    setSubmitSuccess("Cadastro realizado com sucesso! 🎉");

    // Limpa form e erros
    setFormData({
      nome: "",
      email: "",
      senha: "",
      confirmarSenha: "",
      cpf: "",
      telefone: "",
      cep: "",
      endereco: "",
    });
    setErrors({});
  }

  return (
    <div className="container">
      <h1>Cadastro</h1>

      {submitSuccess && <p className="success">{submitSuccess}</p>}

      <form onSubmit={handleSubmit} className="form" noValidate>
        <label>
          Nome:
          <input
            type="text"
            name="nome"
            value={formData.nome}
            onChange={handleChange}
            placeholder="Digite seu nome"
            aria-invalid={!!errors.nome}
            aria-describedby="nome-error"
          />
          {errors.nome && <span id="nome-error" className="error">{errors.nome}</span>}
        </label>

        <label>
          E-mail:
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Digite seu e-mail"
            aria-invalid={!!errors.email}
            aria-describedby="email-error"
          />
          {errors.email && <span id="email-error" className="error">{errors.email}</span>}
        </label>

        <label>
          CPF:
          <input
            type="text"
            name="cpf"
            value={formData.cpf}
            onChange={handleChange}
            placeholder="999.999.999-99"
            maxLength={14}
            aria-invalid={!!errors.cpf}
            aria-describedby="cpf-error"
          />
          {errors.cpf && <span id="cpf-error" className="error">{errors.cpf}</span>}
        </label>

        <label>
          Telefone celular:
          <input
            type="tel"
            name="telefone"
            value={formData.telefone}
            onChange={handleChange}
            placeholder="(99) 99999-9999"
            maxLength={15}
            aria-invalid={!!errors.telefone}
            aria-describedby="telefone-error"
          />
          {errors.telefone && <span id="telefone-error" className="error">{errors.telefone}</span>}
        </label>

        <label>
          CEP:
          <input
            type="text"
            name="cep"
            value={formData.cep}
            onChange={handleChange}
            placeholder="99.999-999"
            maxLength={10}
            aria-invalid={!!errors.cep}
            aria-describedby="cep-error"
          />
          {errors.cep && <span id="cep-error" className="error">{errors.cep}</span>}
        </label>

        <label>
          Endereço:
          <input
            type="text"
            name="endereco"
            value={formData.endereco}
            onChange={handleChange}
            placeholder="Digite seu endereço"
            aria-invalid={!!errors.endereco}
            aria-describedby="endereco-error"
          />
          {errors.endereco && <span id="endereco-error" className="error">{errors.endereco}</span>}
        </label>

        <label>
          Senha:
          <div className="senha-container">
            <input
              type={showSenha ? "text" : "password"}
              name="senha"
              value={formData.senha}
              onChange={handleChange}
              placeholder="Digite sua senha"
              aria-invalid={!!errors.senha}
              aria-describedby="senha-error"
            />
            <button
              type="button"
              className="toggle-senha"
              onClick={() => setShowSenha(!showSenha)}
              aria-label={showSenha ? "Ocultar senha" : "Mostrar senha"}
            >
              {showSenha ? "🙈" : "👁️"}
            </button>
          </div>
        </label>

        <label>
          Confirmar senha:
          <div className="senha-container">
            <input
              type={showConfirmarSenha ? "text" : "password"}
              name="confirmarSenha"
              value={formData.confirmarSenha}
              onChange={handleChange}
              placeholder="Confirme sua senha"
              aria-invalid={!!errors.senha}
              aria-describedby="senha-error"
            />
            <button
              type="button"
              className="toggle-senha"
              onClick={() => setShowConfirmarSenha(!showConfirmarSenha)}
              aria-label={showConfirmarSenha ? "Ocultar senha" : "Mostrar senha"}
            >
              {showConfirmarSenha ? "🙈" : "👁️"}
            </button>
          </div>
          {errors.senha && <span id="senha-error" className="error">{errors.senha}</span>}
        </label>

        <button type="submit" disabled={Object.keys(errors).length > 0}>
          Cadastrar
        </button>
      </form>
    </div>
  );
}
