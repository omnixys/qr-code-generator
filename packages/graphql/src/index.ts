export const QR_PLATFORM_OPERATIONS = String.raw`
  query QrDashboard($workspaceId: ID!) {
    workspace(id: $workspaceId) {
      id
      name
      scansToday
      campaigns {
        id
        name
        status
        scans
      }
    }
  }

  mutation CreateDynamicQr($input: CreateDynamicQrInput!) {
    createDynamicQr(input: $input) {
      id
      title
      shortUrl
      status
    }
  }
`;
