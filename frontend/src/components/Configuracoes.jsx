import { useState } from 'react'
import { supabase } from '../lib/supabase'
import './Configuracoes.css'

function Configuracoes({ user, onLogout }) {
  const [name, setName] = useState(user?.user_metadata?.name || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [deleteConfirmation, setDeleteConfirmation] = useState('')
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [loadingPassword, setLoadingPassword] = useState(false)
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function clearFeedback() {
    setMessage('')
    setError('')
  }

  async function handleProfileSubmit(event) {
    event.preventDefault()
    clearFeedback()

    if (!name.trim()) {
      setError('Informe seu nome.')
      return
    }

    setLoadingProfile(true)

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        data: { name: name.trim() },
      })

      if (updateError) {
        setError('Não foi possível atualizar o perfil: ' + updateError.message)
        return
      }

      setMessage('Nome atualizado com sucesso!')
    } catch (err) {
      setError('Ocorreu um erro ao atualizar o perfil: ' + err.message)
    } finally {
      setLoadingProfile(false)
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault()
    clearFeedback()

    if (!currentPassword) {
      setError('Informe sua senha atual.')
      return
    }

    if (newPassword.length < 8) {
      setError('A nova senha deve ter pelo menos 8 caracteres.')
      return
    }

    if (!/[a-z]/.test(newPassword)) {
      setError('A nova senha deve conter pelo menos uma letra minúscula.')
      return
    }

    if (!/[A-Z]/.test(newPassword)) {
      setError('A nova senha deve conter pelo menos uma letra maiúscula.')
      return
    }

    if (!/[0-9]/.test(newPassword)) {
      setError('A nova senha deve conter pelo menos um número.')
      return
    }

    if (!/[^A-Za-z0-9]/.test(newPassword)) {
      setError('A nova senha deve conter pelo menos um símbolo.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('A confirmação da senha não corresponde.')
      return
    }

    if (newPassword === currentPassword) {
      setError('A nova senha deve ser diferente da senha atual.')
      return
    }

    setLoadingPassword(true)

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
        current_password: currentPassword,
      })

      if (updateError) {
        setError('Não foi possível alterar a senha: ' + updateError.message)
        return
      }

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setMessage('Senha alterada com sucesso!')
    } catch (err) {
      setError('Ocorreu um erro ao alterar a senha: ' + err.message)
    } finally {
      setLoadingPassword(false)
    }
  }

  async function handleDeleteAccount() {
    clearFeedback()

    if (deleteConfirmation !== 'EXCLUIR') {
      setError('Digite EXCLUIR para confirmar a exclusão da conta.')
      return
    }

    const confirmed = window.confirm(
      'Esta ação é permanente. Sua conta e seus dados serão excluídos. Deseja continuar?'
    )

    if (!confirmed) return

    setLoadingDelete(true)

    try {
      const { error: functionError } = await supabase.functions.invoke('delete-account')

      if (functionError) {
        setError(
          'Não foi possível excluir a conta: ' + functionError.message
        )
        return
      }

      // A função administrativa já excluiu a conta. Limpa apenas a sessão local.
      const { error: signOutError } = await supabase.auth.signOut({
        scope: 'local',
      })

      if (signOutError) {
        setError(
          'A conta foi excluída, mas não foi possível limpar a sessão local. Feche e abra o site novamente.'
        )
        return
      }

      // O evento SIGNED_OUT do App.jsx deve redirecionar para o login.
    } catch (err) {
      setError('Ocorreu um erro ao excluir a conta: ' + err.message)
    } finally {
      setLoadingDelete(false)
    }
  }

  return (
    <div className="dashboard-content configuracoes-page">

      <div className="welcome-section">
        <div>
          <span className="header-overline">PREFERÊNCIAS DA CONTA</span>
          <h2>Configurações.</h2>
          <p>Gerencie seus dados de perfil e a segurança da sua conta.</p>
        </div>
      </div>

      {error && (
        <div className="dashboard-error configuracoes-feedback">
          <i className="bi bi-exclamation-circle"></i>
          {error}
        </div>
      )}

      {message && (
        <div className="configuracoes-success">
          <i className="bi bi-check-circle"></i>
          {message}
        </div>
      )}

      <section className="dashboard-panel configuracoes-panel">
        <div className="panel-heading">
          <div>
            <span className="header-overline">DADOS PESSOAIS</span>
            <h3>Perfil</h3>
          </div>
          <i className="bi bi-person-circle configuracoes-panel-icon"></i>
        </div>

        <form className="configuracoes-form" onSubmit={handleProfileSubmit}>
          <div className="configuracoes-field">
            <label htmlFor="config-name">Nome</label>
            <input
              id="config-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Seu nome"
              maxLength={100}
              required
            />
          </div>

          <div className="configuracoes-field">
            <label htmlFor="config-email">E-mail da conta</label>
            <input
              id="config-email"
              type="email"
              value={user?.email || ''}
              readOnly
              disabled
            />
            <span className="configuracoes-hint">
              O e-mail é exibido aqui como identificação da conta.
            </span>
          </div>

          <button
            className="dashboard-back-button configuracoes-action"
            type="submit"
            disabled={loadingProfile}
          >
            {loadingProfile ? 'Salvando...' : 'Salvar perfil'}
          </button>
        </form>
      </section>

      <section className="dashboard-panel configuracoes-panel">
        <div className="panel-heading">
          <div>
            <span className="header-overline">PROTEÇÃO DA CONTA</span>
            <h3>Alterar senha</h3>
          </div>
          <i className="bi bi-shield-lock configuracoes-panel-icon"></i>
        </div>

        <form className="configuracoes-form" onSubmit={handlePasswordSubmit}>
          <div className="configuracoes-field">
            <label htmlFor="config-current-password">Senha atual</label>
            <div className="configuracoes-password-wrapper">
              <input
                id="config-current-password"
                type={showCurrentPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="Digite sua senha atual"
                required
              />
              <button
                className="configuracoes-password-toggle"
                type="button"
                onClick={() => setShowCurrentPassword((visible) => !visible)}
                aria-label={showCurrentPassword ? 'Ocultar senha atual' : 'Mostrar senha atual'}
                aria-pressed={showCurrentPassword}
              >
                <i className={`bi ${showCurrentPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
              </button>
            </div>
          </div>

          <div className="configuracoes-field">
            <label htmlFor="config-new-password">Nova senha</label>
            <div className="configuracoes-password-wrapper">
              <input
                id="config-new-password"
                type={showNewPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Digite a nova senha"
                minLength={8}
                required
              />
              <button
                className="configuracoes-password-toggle"
                type="button"
                onClick={() => setShowNewPassword((visible) => !visible)}
                aria-label={showNewPassword ? 'Ocultar nova senha' : 'Mostrar nova senha'}
                aria-pressed={showNewPassword}
              >
                <i className={`bi ${showNewPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
              </button>
            </div>
          </div>

          <div className="configuracoes-field">
            <label htmlFor="config-confirm-password">Confirmar nova senha</label>
            <div className="configuracoes-password-wrapper">
              <input
                id="config-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Digite novamente a nova senha"
                minLength={8}
                required
              />
              <button
                className="configuracoes-password-toggle"
                type="button"
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                aria-label={showConfirmPassword ? 'Ocultar confirmação da senha' : 'Mostrar confirmação da senha'}
                aria-pressed={showConfirmPassword}
              >
                <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
              </button>
            </div>
          </div>

          <span className="configuracoes-hint">
            Use pelo menos 8 caracteres, incluindo letras maiúsculas, minúsculas,
            números e símbolos.
          </span>

          <button
            className="dashboard-back-button configuracoes-action"
            type="submit"
            disabled={loadingPassword}
          >
            {loadingPassword ? 'Atualizando...' : 'Alterar senha'}
          </button>
        </form>
      </section>

      <section className="dashboard-panel configuracoes-panel">
        <div className="panel-heading">
          <div>
            <span className="header-overline">SESSÃO</span>
            <h3>Acesso à conta</h3>
          </div>
          <i className="bi bi-box-arrow-right configuracoes-panel-icon"></i>
        </div>

        <p className="configuracoes-description">
          Encerre sua sessão neste dispositivo. Seus dados financeiros continuarão salvos.
        </p>

        <button
          className="dashboard-back-button configuracoes-action"
          type="button"
          onClick={onLogout}
        >
          <i className="bi bi-box-arrow-left"></i>
          Sair da conta
        </button>
      </section>

      <section className="dashboard-panel configuracoes-panel configuracoes-danger">
        <div className="panel-heading">
          <div>
            <span className="header-overline">AÇÃO PERMANENTE</span>
            <h3>Excluir conta</h3>
          </div>
          <i className="bi bi-exclamation-triangle configuracoes-danger-icon"></i>
        </div>

        <p className="configuracoes-description">
          A exclusão é permanente e remove a conta e os dados financeiros associados.
          Esta operação é processada com segurança no servidor.
        </p>

        <div className="configuracoes-field">
          <label htmlFor="config-delete-confirmation">
            Digite EXCLUIR para confirmar
          </label>
          <input
            id="config-delete-confirmation"
            type="text"
            value={deleteConfirmation}
            onChange={(event) => setDeleteConfirmation(event.target.value)}
            placeholder="EXCLUIR"
            autoComplete="off"
          />
        </div>

        <button
          className="configuracoes-delete-button"
          type="button"
          onClick={handleDeleteAccount}
          disabled={loadingDelete || deleteConfirmation !== 'EXCLUIR'}
        >
          {loadingDelete ? 'Processando...' : 'Excluir minha conta'}
        </button>
      </section>

      <div className="dashboard-footer">
        FINANCE GOLD © 2026 — CONTROLE FINANCEIRO INTELIGENTE
      </div>

    </div>
  )
}

export default Configuracoes
