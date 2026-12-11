import base64

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec


private_key = ec.generate_private_key(ec.SECP256R1())
public_key = private_key.public_key()

private_pem = private_key.private_bytes(
    encoding=serialization.Encoding.PEM,
    format=serialization.PrivateFormat.PKCS8,
    encryption_algorithm=serialization.NoEncryption(),
)

with open("vapid_private.pem", "wb") as file:
    file.write(private_pem)

public_bytes = public_key.public_bytes(
    encoding=serialization.Encoding.X962,
    format=serialization.PublicFormat.UncompressedPoint,
)

public_key_string = base64.urlsafe_b64encode(public_bytes).decode("utf-8").rstrip("=")

print("VAPID keys generated successfully!")
print("\nYour PUBLIC key:")
print(public_key_string)
print("\nPrivate key saved in vapid_private.pem")
