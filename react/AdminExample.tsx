import React, { useState } from 'react'

const AdminExample = () => {
  const [entity, setEntity] = useState('explorerrecord')
  const [operation, setOperation] = useState('search')
  const [fields, setFields] = useState('name,email,status')
  const [where, setWhere] = useState('')
  const [documentId, setDocumentId] = useState('')
  const [body, setBody] = useState('{\n  "name": "Aditya",\n  "email": "aditya@example.com",\n  "status": "active"\n}')
  const [response, setResponse] = useState('')

  const runSearch = async () => {
    const params = new URLSearchParams()

    console.log('Where clause:', where)

    if (fields.trim()) {
      params.set('fields', fields.trim())
    }

    const res = await fetch(`/_v/md/search?${params.toString()}`)
    const text = await res.text()
    setResponse(text)
  }

  const runGetById = async () => {
    if (!documentId.trim()) {
      setResponse('Error: Document ID is required')
      return
    }

    const res = await fetch(`/_v/md/document/${entity}/${documentId}`)
    const text = await res.text()
    setResponse(text)
  }

  const runCreate = async () => {
    try {

      console.log('Raw JSON body:', body)
      const parsedBody = JSON.parse(body)


      console.log('Parsed JSON body:', parsedBody)

      const res = await fetch('/_v/md/document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(parsedBody),
      })

      console.log('Response status:', res)

      const text = await res.text()
      setResponse(text)
    } catch (err) {
      setResponse('Invalid JSON or error: ' + (err as any).message)
    }
  }

  const runUpdate = async () => {
    if (!documentId.trim()) {
      setResponse('Error: Document ID is required')
      return
    }

    const res = await fetch(`/_v/md/document/${entity}/${documentId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body,
    })

    const text = await res.text()
    setResponse(text)
  }

  const runDelete = async () => {
    if (!documentId.trim()) {
      setResponse('Error: Document ID is required')
      return
    }

    const res = await fetch(`/_v/md/document/${entity}/${documentId}`, {
      method: 'DELETE',
    })

    const text = await res.text()
    setResponse(text)
  }

  const handleRun = async () => {
    try {
      if (operation === 'search') await runSearch()
      else if (operation === 'getById') await runGetById()
      else if (operation === 'create') await runCreate()
      else if (operation === 'update') await runUpdate()
      else if (operation === 'delete') await runDelete()
    } catch (err) {
      setResponse('Error: ' + (err as any).message)
    }
  }

  return (
    <div style={{ padding: '20px' }}>
      <h2>VTEX Masterdata Explorer</h2>

      <div style={{ marginBottom: '10px' }}>
        <label>Entity: </label>
        <input
          value={entity}
          onChange={(e) => setEntity(e.target.value)}
          style={{ marginLeft: '8px', width: '300px' }}
        />
      </div>

      <div style={{ marginBottom: '10px' }}>
        <label>Operation: </label>
        <select
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
          style={{ marginLeft: '8px' }}
        >
          <option value="search">Search</option>
          <option value="getById">Get by ID</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
        </select>
      </div>

      {operation === 'search' && (
        <>
          <div style={{ marginBottom: '10px' }}>
            <label>Fields: </label>
            <input
              value={fields}
              onChange={(e) => setFields(e.target.value)}
              style={{ marginLeft: '8px', width: '500px' }}
            />
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label>Where: </label>
            <input
              value={where}
              onChange={(e) => setWhere(e.target.value)}
              placeholder='e.g. status=active'
              style={{ marginLeft: '8px', width: '500px' }}
            />
          </div>
        </>
      )}

      {(operation === 'getById' || operation === 'update' || operation === 'delete') && (
        <div style={{ marginBottom: '10px' }}>
          <label>Document ID: </label>
          <input
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
            style={{ marginLeft: '8px', width: '400px' }}
          />
        </div>
      )}

      {(operation === 'create' || operation === 'update') && (
        <div style={{ marginBottom: '10px' }}>
          <label>JSON Body:</label>
          <br />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            style={{ width: '700px', height: '180px', marginTop: '8px' }}
          />
        </div>
      )}

      <button onClick={handleRun}>Run</button>

      <pre
        style={{
          marginTop: '20px',
          background: '#eee',
          padding: '12px',
          whiteSpace: 'pre-wrap',
        }}
      >
        {response}
      </pre>
    </div>
  )
}

export default AdminExample
