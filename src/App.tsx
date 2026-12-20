
import { useState } from 'react'
import './App.css'
import PdfHashUploader from "./components/pdfHashUploader";
import WalletConnect from "./components/WalletConnect";

function App() {
  const [activeSection, setActiveSection] = useState<
    'register' | 'verify' | null
  >(null)

  return (
    <main>
      <h1>VowChain</h1>

      <h2>Blockchain-Based Document Verification</h2>

      <p>
        Securely register and verify important documents
        using blockchain technology.
      </p>

      <p>
        VowChain allows users to create a digital fingerprint
        of a PDF document and register it on Ethereum Sepolia.
        The document can later be verified to check if it
        has remained unchanged.
      </p>

      <div className="button-container">
        <button onClick={() => setActiveSection('register')}>
          Register Document
        </button>

        <button onClick={() => setActiveSection('verify')}>
          Verify Document
        </button>
      </div>

      {activeSection === 'register' && (
        <section>
          <h2>Register a Document</h2>
          <p>
            Select a PDF document to register its digital
            fingerprint on the blockchain.
          </p>

          <PdfHashUploader />
          <WalletConnect />
        </section>
      )}

      {activeSection === 'verify' && (
        <section>
          <h2>Verify a Document</h2>
          <p>
            Verify that your PDF document matches a
            previously registered blockchain record.
          </p>
        </section>
      )}
    </main>
  )
}

export default App
