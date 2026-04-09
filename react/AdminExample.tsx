import React, { useState } from 'react'
import Papa, { ParseError, ParseResult } from 'papaparse'

type BulkAction = 'create' | 'update' | 'delete'
type Operation =
  | 'search'
  | 'getById'
  | 'create'
  | 'update'
  | 'delete'
  | 'bulkCreate'
  | 'bulkUpdate'
  | 'bulkDelete'

type CsvRow = Record<string, string>

const AdminExample = () => {
  const [entity, setEntity] = useState('explorerrecord')
  const [operation, setOperation] = useState<Operation>('search')
  const [fields, setFields] = useState('name,email,status')
  const [where, setWhere] = useState('')
  const [documentId, setDocumentId] = useState('')
  const [body, setBody] = useState(
    '{\n  "name": "Aditya",\n  "email": "aditya@example.com",\n  "status": "active"\n}'
  )
  const [response, setResponse] = useState('')
  const [csvRows, setCsvRows] = useState<CsvRow[]>([])
  const [fileName, setFileName] = useState('')

  const safeErrorMessage = (err: unknown) => {
    return err instanceof Error ? err.message : String(err)
  }

  const formatResponse = async (res: Response) => {
    const text = await res.text()

    try {
      const parsed = JSON.parse(text)
      return JSON.stringify(parsed, null, 2)
    } catch {
      return text
    }
  }



  const handleCsvUpload = (file: File) => {
    setFileName(file.name)

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results: ParseResult<CsvRow>) => {
        setCsvRows(results.data)
      },
      error: (error: Error | ParseError) => {
        setResponse(`CSV parse error: ${error.message}`)
      },
    })
  }

  const runSearch = async () => {
    const params = new URLSearchParams()

    if (fields.trim()) params.set('fields', fields.trim())
    if (where.trim()) params.set('where', where.trim())

    const res = await fetch(`/_v/md/search?${params.toString()}`)
    const formatted = await formatResponse(res)
    setResponse(formatted)
  }

  const runGetById = async () => {
    if (!documentId.trim()) {
      setResponse('Error: Document ID is required')
      return
    }

    const res = await fetch(`/_v/md/document/${documentId.trim()}`)
    const formatted = await formatResponse(res)
    setResponse(formatted)
  }

  const runCreate = async () => {
    try {
      const parsedBody = JSON.parse(body)

      const res = await fetch('/_v/md/document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(parsedBody),
      })

      const formatted = await formatResponse(res)
      setResponse(formatted)
    } catch (err) {
      setResponse(`Invalid JSON or error: ${safeErrorMessage(err)}`)
    }
  }

  const runUpdate = async () => {
    if (!documentId.trim()) {
      setResponse('Error: Document ID is required')
      return
    }

    try {
      const parsedBody = JSON.parse(body)

      const res = await fetch(`/_v/md/document/${documentId.trim()}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(parsedBody),
      })

      const formatted = await formatResponse(res)
      setResponse(formatted)
    } catch (err) {
      setResponse(`Invalid JSON or error: ${safeErrorMessage(err)}`)
    }
  }

  const runDelete = async () => {
    if (!documentId.trim()) {
      setResponse('Error: Document ID is required')
      return
    }

    const res = await fetch(`/_v/md/document/${documentId.trim()}`, {
      method: 'DELETE',
    })

    const formatted = await formatResponse(res)
    setResponse(formatted)
  }

  const runBulk = async (type: BulkAction) => {
    if (!csvRows.length) {
      setResponse('Error: Please upload a CSV file first')
      return
    }

    const res = await fetch(`/_v/md/bulk/${type}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ rows: csvRows }),
    })

    const formatted = await formatResponse(res)
    setResponse(formatted)
  }

  const handleRun = async () => {
    try {
      if (operation === 'search') {
        await runSearch()
        return
      }

      if (operation === 'getById') {
        await runGetById()
        return
      }

      if (operation === 'create') {
        await runCreate()
        return
      }

      if (operation === 'update') {
        await runUpdate()
        return
      }

      if (operation === 'delete') {
        await runDelete()
        return
      }

      if (operation === 'bulkCreate') {
        await runBulk('create')
        return
      }

      if (operation === 'bulkUpdate') {
        await runBulk('update')
        return
      }

      if (operation === 'bulkDelete') {
        await runBulk('delete')
      }
    } catch (err) {
      setResponse(`Error: ${safeErrorMessage(err)}`)
    }
  }

  const showSearchFields = operation === 'search'
  const showDocumentId =
    operation === 'getById' ||
    operation === 'update' ||
    operation === 'delete'
  const showJsonBody = operation === 'create' || operation === 'update'
  const showCsvUpload =
    operation === 'bulkCreate' ||
    operation === 'bulkUpdate' ||
    operation === 'bulkDelete'

  return (
    <div style={{ padding: '20px', maxWidth: '900px' }}>
      <h2>VTEX Masterdata Explorer</h2>

      <div style={{ marginBottom: '12px' }}>
        <label htmlFor="entityInput">Entity: </label>
        <input
          id="entityInput"
          value={entity}
          onChange={(e) => setEntity(e.target.value)}
          style={{ marginLeft: '8px', width: '250px' }}
        />
      </div>

      <div style={{ marginBottom: '12px' }}>
        <label htmlFor="operationSelect">Operation: </label>
        <select
          id="operationSelect"
          value={operation}
          onChange={(e) => setOperation(e.target.value as Operation)}
          style={{ marginLeft: '8px' }}
        >
          <option value="search">Search</option>
          <option value="getById">Get by ID</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
          <option value="bulkCreate">Bulk Create</option>
          <option value="bulkUpdate">Bulk Update</option>
          <option value="bulkDelete">Bulk Delete</option>
        </select>
      </div>

      {showSearchFields && (
        <>
          <div style={{ marginBottom: '12px' }}>
            <label htmlFor="fieldsInput">Fields: </label>
            <input
              id="fieldsInput"
              value={fields}
              onChange={(e) => setFields(e.target.value)}
              style={{ marginLeft: '8px', width: '500px' }}
            />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label htmlFor="whereInput">Where: </label>
            <input
              id="whereInput"
              value={where}
              onChange={(e) => setWhere(e.target.value)}
              placeholder="e.g. status=active"
              style={{ marginLeft: '8px', width: '500px' }}
            />
          </div>
        </>
      )}

      {showDocumentId && (
        <div style={{ marginBottom: '12px' }}>
          <label htmlFor="documentIdInput">Document ID: </label>
          <input
            id="documentIdInput"
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
            style={{ marginLeft: '8px', width: '400px' }}
          />
        </div>
      )}

      {showJsonBody && (
        <div style={{ marginBottom: '12px' }}>
          <label htmlFor="jsonBodyInput">JSON Body:</label>
          <br />
          <textarea
            id="jsonBodyInput"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            style={{
              width: '100%',
              maxWidth: '800px',
              height: '180px',
              marginTop: '8px',
              fontFamily: 'monospace',
            }}
          />
        </div>
      )}

      {showCsvUpload && (
        <div style={{ marginBottom: '12px' }}>
          <label htmlFor="csvFileInput">Upload CSV:</label>
          <br />
          <input
            id="csvFileInput"
            type="file"
            accept=".csv"
            onChange={(e) => {
              const file = e.target.files && e.target.files[0]
              if (file) {
                handleCsvUpload(file)
              }
            }}
            style={{ marginTop: '8px' }}
          />
          {fileName ? (
            <p style={{ marginTop: '8px' }}>Selected file: {fileName}</p>
          ) : null}
          {csvRows.length ? (
            <p style={{ marginTop: '8px' }}>Parsed rows: {csvRows.length}</p>
          ) : null}
        </div>
      )}

      <button onClick={handleRun}>Run</button>

      <pre
        style={{
          marginTop: '20px',
          background: '#eee',
          padding: '12px',
          whiteSpace: 'pre-wrap',
          overflowX: 'auto',
        }}
      >
        {response}
      </pre>
    </div>
  )
}

export default AdminExample
